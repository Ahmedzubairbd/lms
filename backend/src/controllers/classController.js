const db = require('../models');
const { Op } = require('sequelize');

// Get all classes
exports.getAllClasses = async (req, res) => {
  try {
    const { page = 1, limit = 10, grade, academicYear, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (grade) whereClause.grade = grade;
    if (academicYear) whereClause.academicYear = academicYear;
    if (status) whereClause.status = status;

    const { count, rows: classes } = await db.Class.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email'],
          }],
        },
        {
          model: db.Subject,
          as: 'subjects',
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['grade', 'ASC'], ['name', 'ASC']],
    });

    res.json({
      success: true,
      data: {
        classes,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get all classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message,
    });
  }
};

// Get single class
exports.getClassById = async (req, res) => {
  try {
    const classRecord = await db.Class.findByPk(req.params.id, {
      include: [
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email', 'phone'],
          }],
        },
        {
          model: db.Subject,
          as: 'subjects',
        },
        {
          model: db.Student,
          as: 'students',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email'],
          }],
        },
      ],
    });

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    res.json({
      success: true,
      data: classRecord,
    });
  } catch (error) {
    console.error('Get class by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class',
      error: error.message,
    });
  }
};

// Create class
exports.createClass = async (req, res) => {
  try {
    const {
      name,
      section,
      grade,
      academicYear,
      room,
      capacity,
      classTeacherId,
      schedule,
    } = req.body;

    const classRecord = await db.Class.create({
      name,
      section: section || null,
      grade,
      academicYear,
      room: room || null,
      capacity: capacity || null,
      classTeacherId: classTeacherId || null, // Convert empty string to null
      schedule: schedule || null,
    });

    const createdClass = await db.Class.findByPk(classRecord.id, {
      include: [
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName'],
          }],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: createdClass,
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating class',
      error: error.message,
    });
  }
};

// Update class
exports.updateClass = async (req, res) => {
  try {
    const classRecord = await db.Class.findByPk(req.params.id);

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const {
      name,
      section,
      grade,
      academicYear,
      room,
      capacity,
      classTeacherId,
      schedule,
      status,
    } = req.body;

    await classRecord.update({
      name: name || classRecord.name,
      section: section !== undefined ? section : classRecord.section,
      grade: grade || classRecord.grade,
      academicYear: academicYear || classRecord.academicYear,
      room: room !== undefined ? room : classRecord.room,
      capacity: capacity !== undefined ? capacity : classRecord.capacity,
      classTeacherId: classTeacherId !== undefined ? classTeacherId : classRecord.classTeacherId,
      schedule: schedule !== undefined ? schedule : classRecord.schedule,
      status: status || classRecord.status,
    });

    const updatedClass = await db.Class.findByPk(classRecord.id, {
      include: [
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName'],
          }],
        },
      ],
    });

    res.json({
      success: true,
      message: 'Class updated successfully',
      data: updatedClass,
    });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating class',
      error: error.message,
    });
  }
};

// Delete class
exports.deleteClass = async (req, res) => {
  try {
    const classRecord = await db.Class.findByPk(req.params.id);

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    await classRecord.destroy();

    res.json({
      success: true,
      message: 'Class deleted successfully',
    });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting class',
      error: error.message,
    });
  }
};

// Add subject to class
exports.addSubjectToClass = async (req, res) => {
  try {
    const { subjectId } = req.body;
    const classRecord = await db.Class.findByPk(req.params.id);

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const subject = await db.Subject.findByPk(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    await classRecord.addSubject(subject);

    res.json({
      success: true,
      message: 'Subject added to class successfully',
    });
  } catch (error) {
    console.error('Add subject to class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding subject to class',
      error: error.message,
    });
  }
};

// Get class attendance
exports.getClassAttendance = async (req, res) => {
  try {
    const { date, startDate, endDate } = req.query;

    const whereClause = { classId: req.params.id };

    if (date) {
      whereClause.date = date;
    } else if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate],
      };
    }

    const attendance = await db.Attendance.findAll({
      where: whereClause,
      include: [{
        model: db.Student,
        as: 'student',
        include: [{
          model: db.User,
          as: 'user',
          attributes: ['firstName', 'lastName'],
        }],
      }],
      order: [['date', 'DESC']],
    });

    res.json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    console.error('Get class attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class attendance',
      error: error.message,
    });
  }
};

// Get students in a class
exports.getClassStudents = async (req, res) => {
  try {
    const classId = req.params.id;

    const classRecord = await db.Class.findByPk(classId);
    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const enrollments = await db.Enrollment.findAll({
      where: { classId },
      include: [{
        model: db.Student,
        as: 'student',
        include: [{
          model: db.User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email'],
        }],
      }],
    });

    // Map enrollments to include student data with enrollment info
    const students = enrollments.map(e => ({
      ...e.student.toJSON(),
      Enrollment: {
        rollNumber: e.rollNumber,
        enrollmentDate: e.enrollmentDate,
        status: e.status
      }
    }));

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    console.error('Get class students error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class students',
      error: error.message,
    });
  }
};

// Get subjects assigned to a class
exports.getClassSubjects = async (req, res) => {
  try {
    const classRecord = await db.Class.findByPk(req.params.id, {
      include: [{
        model: db.Subject,
        as: 'subjects',
        include: [{
          model: db.Teacher,
          as: 'teachers',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email'],
          }],
        }],
      }],
    });

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    res.json({
      success: true,
      data: classRecord.subjects || [],
    });
  } catch (error) {
    console.error('Get class subjects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class subjects',
      error: error.message,
    });
  }
};

// Remove subject from class
exports.removeSubjectFromClass = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const classRecord = await db.Class.findByPk(req.params.id);

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const subject = await db.Subject.findByPk(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    await classRecord.removeSubject(subject);

    res.json({
      success: true,
      message: 'Subject removed from class successfully',
    });
  } catch (error) {
    console.error('Remove subject from class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing subject from class',
      error: error.message,
    });
  }
};

// Get subjects NOT assigned to a class
exports.getSubjectsNotInClass = async (req, res) => {
  try {
    const classRecord = await db.Class.findByPk(req.params.id, {
      include: [{ model: db.Subject, as: 'subjects' }],
    });

    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const assignedSubjectIds = classRecord.subjects.map(s => s.id);

    const whereClause = {};
    if (assignedSubjectIds.length > 0) {
      whereClause.id = { [db.Sequelize.Op.notIn]: assignedSubjectIds };
    }

    const subjects = await db.Subject.findAll({
      where: whereClause,
      order: [['name', 'ASC']],
    });

    res.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    console.error('Get subjects not in class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects',
      error: error.message,
    });
  }
};