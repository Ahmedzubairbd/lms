const db = require('../models');

// Get parent's children
exports.getMyChildren = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find parent record
    const parent = await db.Parent.findOne({
      where: { userId },
      include: [
        {
          model: db.Student,
          as: 'children',
          include: [
            { model: db.User, as: 'user', attributes: ['firstName', 'lastName', 'email'] },
          ],
        },
      ],
    });

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    res.json({
      success: true,
      data: { children: parent.children || [] },
    });
  } catch (error) {
    console.error('Error fetching children:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching children',
      error: error.message,
    });
  }
};

// Get specific child's details (for parent)
exports.getChildDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const { studentId } = req.params;

    // Verify parent has access to this student
    const parent = await db.Parent.findOne({ where: { userId } });
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    const student = await db.Student.findOne({
      where: { id: studentId, parentId: parent.id },
      include: [
        { model: db.User, as: 'user', attributes: ['firstName', 'lastName', 'email'] },
        {
          model: db.Grade,
          as: 'grades',
          include: [{ model: db.Subject, as: 'subject' }],
          order: [['createdAt', 'DESC']],
          limit: 10,
        },
        {
          model: db.Attendance,
          as: 'attendanceRecords',
          order: [['date', 'DESC']],
          limit: 30,
        },
        {
          model: db.Class,
          as: 'enrolledClasses',
          through: { attributes: [] },
        },
      ],
    });

    if (!student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This student is not linked to your account.',
      });
    }

    // Calculate attendance summary
    const attendanceSummary = student.attendanceRecords.reduce((acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {});

    // Calculate grade average
    const gradeAverage =
      student.grades.length > 0
        ? (student.grades.reduce((sum, g) => sum + g.score, 0) / student.grades.length).toFixed(1)
        : null;

    res.json({
      success: true,
      data: {
        student,
        attendanceSummary,
        gradeAverage,
        totalClasses: student.attendanceRecords.length,
      },
    });
  } catch (error) {
    console.error('Error fetching child details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching child details',
      error: error.message,
    });
  }
};

// Get child's attendance (for parent)
exports.getChildAttendance = async (req, res) => {
  try {
    const userId = req.user.id;
    const { studentId } = req.params;

    const parent = await db.Parent.findOne({ where: { userId } });
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    const student = await db.Student.findOne({
      where: { id: studentId, parentId: parent.id },
    });

    if (!student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const attendance = await db.Attendance.findAll({
      where: { studentId },
      include: [{ model: db.Class, as: 'class' }],
      order: [['date', 'DESC']],
      limit: 30,
    });

    res.json({
      success: true,
      data: { attendance },
    });
  } catch (error) {
    console.error('Error fetching child attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message,
    });
  }
};

// Get child's grades (for parent)
exports.getChildGrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const { studentId } = req.params;

    const parent = await db.Parent.findOne({ where: { userId } });
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    const student = await db.Student.findOne({
      where: { id: studentId, parentId: parent.id },
    });

    if (!student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const grades = await db.Grade.findAll({
      where: { studentId },
      include: [
        { model: db.Subject, as: 'subject' },
        {
          model: db.Teacher,
          as: 'gradedBy',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: { grades },
    });
  } catch (error) {
    console.error('Error fetching child grades:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching grades',
      error: error.message,
    });
  }
};

// Get child's timetable (for parent)
exports.getChildTimetable = async (req, res) => {
  try {
    const userId = req.user.id;
    const { studentId } = req.params;

    const parent = await db.Parent.findOne({ where: { userId } });
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    const student = await db.Student.findOne({
      where: { id: studentId, parentId: parent.id },
      include: [
        {
          model: db.Class,
          as: 'enrolledClasses',
          through: { attributes: [] },
          include: [{ model: db.Subject, as: 'subjects' }],
        },
      ],
    });

    if (!student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const classData = student.enrolledClasses?.[0]; // Primary class

    res.json({
      success: true,
      data: {
        class: classData,
        schedule: classData?.schedule || {},
      },
    });
  } catch (error) {
    console.error('Error fetching child timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetable',
      error: error.message,
    });
  }
};

// Get child's fees (for parent)
exports.getChildFees = async (req, res) => {
  try {
    const userId = req.user.id;
    const { studentId } = req.params;

    const parent = await db.Parent.findOne({ where: { userId } });
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent profile not found',
      });
    }

    const student = await db.Student.findOne({
      where: { id: studentId, parentId: parent.id },
    });

    if (!student) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    const fees = await db.Fee.findAll({
      where: { studentId },
      include: [
        {
          model: db.FeePayment,
          as: 'payments',
          order: [['paymentDate', 'DESC']],
        },
      ],
      order: [['dueDate', 'DESC']],
    });

    // Calculate totals
    const summary = {
      totalDue: 0,
      totalPaid: 0,
      balance: 0,
    };

    fees.forEach(fee => {
      summary.totalDue += parseFloat(fee.amount);
      const paid = fee.payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
      summary.totalPaid += paid;
    });
    summary.balance = summary.totalDue - summary.totalPaid;

    res.json({
      success: true,
      data: { fees, summary },
    });
  } catch (error) {
    console.error('Error fetching child fees:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching fees',
      error: error.message,
    });
  }
};

// Get all announcements for parent
exports.getAnnouncements = async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const today = new Date();

    const announcements = await db.Announcement.findAll({
      where: {
        isActive: true,
        targetAudience: { [Op.in]: ['all', 'parents'] },
        publishDate: { [Op.lte]: today },
        [Op.or]: [
          { expiryDate: null },
          { expiryDate: { [Op.gte]: today } },
        ],
      },
      include: [
        {
          model: db.User,
          as: 'author',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['priority', 'DESC'], ['publishDate', 'DESC']],
    });

    res.json({
      success: true,
      data: { announcements },
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcements',
      error: error.message,
    });
  }
};

// Get messages for parent
exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await db.Message.findAll({
      where: { recipientId: userId },
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['firstName', 'lastName', 'email'],
          include: [{ model: db.Role, as: 'role', attributes: ['name'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const unreadCount = messages.filter(m => !m.isRead).length;

    res.json({
      success: true,
      data: { messages, unreadCount },
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message,
    });
  }
};

// Mark message as read
exports.markMessageRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { messageId } = req.params;

    const message = await db.Message.findOne({
      where: { id: messageId, recipientId: userId },
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    await message.update({ isRead: true, readAt: new Date() });

    res.json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (error) {
    console.error('Error marking message read:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating message',
      error: error.message,
    });
  }
};

// Get events calendar for parent
exports.getEvents = async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const { month, year } = req.query;
    
    let whereClause = {
      targetAudience: { [Op.in]: ['all', 'parents'] },
    };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      whereClause.startDate = {
        [Op.between]: [startDate, endDate],
      };
    }

    const events = await db.Event.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'createdByUser',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['startDate', 'ASC'], ['startTime', 'ASC']],
    });

    res.json({
      success: true,
      data: { events },
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message,
    });
  }
};
