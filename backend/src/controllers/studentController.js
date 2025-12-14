const db = require('../models');
const { Op } = require('sequelize');

// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, classId } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) {
      whereClause.status = status;
    }

    const includeClause = [
      {
        model: db.User,
        as: 'user',
        attributes: { exclude: ['password'] },
        where: search ? {
          [Op.or]: [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
          ],
        } : undefined,
      },
      { model: db.Parent, as: 'parent' },
      {
        model: db.Enrollment,
        as: 'enrollments',
        where: { status: 'active' },
        required: false,
        include: [{
          model: db.Class,
          as: 'class',
          attributes: ['id', 'name', 'section', 'academicYear']
        }]
      }
    ];

    // If filtering by specific class
    if (classId) {
      includeClause.push({
        model: db.Class,
        as: 'enrolledClasses',
        where: { id: classId },
      });
    }

    const { count, rows: students } = await db.Student.findAndCountAll({
      where: whereClause,
      include: includeClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      distinct: true
    });

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message,
    });
  }
};

// Get single student
exports.getStudentById = async (req, res) => {
  try {
    const student = await db.Student.findByPk(req.params.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          include: [{ model: db.Role, as: 'role' }],
          attributes: { exclude: ['password'] },
        },
        {
          model: db.Parent,
          as: 'parent',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email', 'phone'],
          }],
        },
        {
          model: db.Class,
          as: 'enrolledClasses',
        },
        {
          model: db.Grade,
          as: 'grades',
          include: [{ model: db.Subject, as: 'subject' }],
          limit: 10,
          order: [['gradedAt', 'DESC']],
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error('Get student by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student',
      error: error.message,
    });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const student = await db.Student.findByPk(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const {
      dateOfBirth,
      gender,
      bloodGroup,
      parentId,
      emergencyContact,
      medicalInfo,
      status,
    } = req.body;

    await student.update({
      dateOfBirth: dateOfBirth || student.dateOfBirth,
      gender: gender || student.gender,
      bloodGroup: bloodGroup !== undefined ? bloodGroup : student.bloodGroup,
      parentId: parentId !== undefined ? parentId : student.parentId,
      emergencyContact: emergencyContact !== undefined ? emergencyContact : student.emergencyContact,
      medicalInfo: medicalInfo !== undefined ? medicalInfo : student.medicalInfo,
      status: status || student.status,
    });

    const updatedStudent = await db.Student.findByPk(student.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] },
        },
      ],
    });

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating student',
      error: error.message,
    });
  }
};

// Enroll student in class
exports.enrollInClass = async (req, res) => {
  try {
    const { studentId, classId, rollNumber } = req.body;

    const student = await db.Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const classRecord = await db.Class.findByPk(classId);
    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Check if student is already enrolled in ANY class (active enrollment)
    const existingEnrollment = await db.Enrollment.findOne({
      where: { 
        studentId,
        status: 'active'
      },
      include: [{
        model: db.Class,
        as: 'class',
        attributes: ['name', 'section']
      }]
    });

    if (existingEnrollment) {
      const currentClass = existingEnrollment.class;
      return res.status(400).json({
        success: false,
        message: `Student is already enrolled in ${currentClass.name} (Section ${currentClass.section}). Please unenroll them first before enrolling in a new class.`,
      });
    }

    const enrollment = await db.Enrollment.create({
      studentId,
      classId,
      rollNumber,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Student enrolled successfully',
      data: enrollment,
    });
  } catch (error) {
    console.error('Enroll student error:', error);
    res.status(500).json({
      success: false,
      message: 'Error enrolling student',
      error: error.message,
    });
  }
};

// Get student grades
exports.getStudentGrades = async (req, res) => {
  try {
    const { academicYear, term, subjectId } = req.query;

    const whereClause = { studentId: req.params.id };

    if (academicYear) whereClause.academicYear = academicYear;
    if (term) whereClause.term = term;
    if (subjectId) whereClause.subjectId = subjectId;

    const grades = await db.Grade.findAll({
      where: whereClause,
      include: [
        { model: db.Subject, as: 'subject' },
        { 
          model: db.Teacher, 
          as: 'gradedBy',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName'],
          }],
        },
      ],
      order: [['gradedAt', 'DESC']],
    });

    res.json({
      success: true,
      data: grades,
    });
  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching grades',
      error: error.message,
    });
  }
};

// Get student attendance
exports.getStudentAttendance = async (req, res) => {
  try {
    const { startDate, endDate, classId } = req.query;

    const whereClause = { studentId: req.params.id };

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate],
      };
    }

    if (classId) {
      whereClause.classId = classId;
    }

    const attendance = await db.Attendance.findAll({
      where: whereClause,
      include: [{ model: db.Class, as: 'class' }],
      order: [['date', 'DESC']],
    });

    // Calculate summary
    const summary = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      excused: attendance.filter(a => a.status === 'excused').length,
    };

    summary.attendanceRate = summary.total > 0 
      ? ((summary.present + summary.late) / summary.total * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        attendance,
        summary,
      },
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message,
    });
  }
};

// ============ Student Self-Service Routes ============

// Get my grades (for logged-in student)
exports.getMyGrades = async (req, res) => {
  try {
    // Find student record for logged in user
    const student = await db.Student.findOne({
      where: { userId: req.user.id }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const grades = await db.Grade.findAll({
      where: { studentId: student.id },
      include: [
        { model: db.Subject, as: 'subject' },
        { 
          model: db.Teacher, 
          as: 'gradedBy',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName'],
          }],
        },
      ],
      order: [['gradedAt', 'DESC']],
    });

    res.json({
      success: true,
      data: { grades }
    });
  } catch (error) {
    console.error('Get my grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching grades',
      error: error.message,
    });
  }
};

// Get my attendance (for logged-in student)
exports.getMyAttendance = async (req, res) => {
  try {
    const student = await db.Student.findOne({
      where: { userId: req.user.id }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    const { startDate, endDate } = req.query;
    const whereClause = { studentId: student.id };

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate],
      };
    }

    const attendance = await db.Attendance.findAll({
      where: whereClause,
      include: [{ model: db.Class, as: 'class' }],
      order: [['date', 'DESC']],
    });

    // Calculate summary
    const summary = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      excused: attendance.filter(a => a.status === 'excused').length,
    };

    summary.attendanceRate = summary.total > 0 
      ? ((summary.present + summary.late) / summary.total * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: { attendance, summary }
    });
  } catch (error) {
    console.error('Get my attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message,
    });
  }
};

// Get my timetable (for logged-in student)
exports.getMyTimetable = async (req, res) => {
  try {
    const student = await db.Student.findOne({
      where: { userId: req.user.id },
      include: [{
        model: db.Class,
        as: 'enrolledClasses',
      }]
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    // Get timetable for student's enrolled classes
    const classIds = student.enrolledClasses?.map(c => c.id) || [];
    
    if (classIds.length === 0) {
      return res.json({
        success: true,
        data: { timetable: [], classes: [] }
      });
    }

    // For now, return basic class info - timetable structure can be expanded
    res.json({
      success: true,
      data: {
        classes: student.enrolledClasses,
        timetable: [] // Would be populated from a Timetable model
      }
    });
  } catch (error) {
    console.error('Get my timetable error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetable',
      error: error.message,
    });
  }
};

// Get my profile (for logged-in student)
exports.getMyProfile = async (req, res) => {
  try {
    const student = await db.Student.findOne({
      where: { userId: req.user.id },
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] },
        },
        {
          model: db.Parent,
          as: 'parent',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email', 'phone'],
          }],
        },
        {
          model: db.Enrollment,
          as: 'enrollments',
          where: { status: 'active' },
          required: false,
          include: [{
            model: db.Class,
            as: 'class',
            attributes: ['id', 'name', 'section', 'academicYear']
          }]
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found'
      });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message,
    });
  }
};

// Admin creates student with user account and optional class enrollment
exports.createStudentWithUser = async (req, res) => {
  const t = await db.sequelize.transaction();
  
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      admissionNumber, // Frontend sends this
      studentId: studentIdFromBody, // Also accept studentId directly
      dateOfBirth,
      gender,
      address,
      classId,
      rollNumber,
      parentId
    } = req.body;

    // Use studentId or admissionNumber (frontend compatibility)
    const studentId = studentIdFromBody || admissionNumber;

    // Validate required fields
    if (!firstName || !lastName || !email || !studentId) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email, and student ID are required'
      });
    }

    // Validate required Student model fields
    if (!dateOfBirth) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Date of birth is required'
      });
    }

    if (!gender || !['male', 'female', 'other'].includes(gender)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Gender is required (male, female, or other)'
      });
    }

    // Check if user with email already exists
    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists'
      });
    }

    // Check if student ID already exists
    const existingStudent = await db.Student.findOne({ where: { studentId } });
    if (existingStudent) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'A student with this student ID already exists'
      });
    }

    // Find the student role
    const studentRole = await db.Role.findOne({ where: { name: 'student' } });
    if (!studentRole) {
      await t.rollback();
      return res.status(500).json({
        success: false,
        message: 'Student role not found in system'
      });
    }

    // Create user account - let the model hook handle password hashing
    const plainPassword = password || 'student123';
    
    const user = await db.User.create({
      firstName,
      lastName,
      email,
      phone: phone || null,
      password: plainPassword,
      roleId: studentRole.id,
      isActive: true
    }, { transaction: t });

    // Create student profile
    const student = await db.Student.create({
      userId: user.id,
      studentId,
      dateOfBirth,
      gender,
      address: address || null,
      parentId: parentId || null
    }, { transaction: t });

    // If classId provided, enroll student in class
    if (classId) {
      // Check if class exists
      const classExists = await db.Class.findByPk(classId);
      if (!classExists) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Selected class does not exist'
        });
      }

      await db.Enrollment.create({
        studentId: student.id,
        classId,
        rollNumber: rollNumber || null,
        enrollmentDate: new Date(),
        status: 'active'
      }, { transaction: t });
    }

    await t.commit();

    // Fetch the complete student data
    const completeStudent = await db.Student.findByPk(student.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] }
        },
        {
          model: db.Class,
          as: 'enrolledClasses'
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: completeStudent,
      credentials: {
        email,
        password: password || 'student123'
      }
    });
  } catch (error) {
    await t.rollback();
    console.error('Create student with user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating student',
      error: error.message
    });
  }
};

// Unenroll student from a class
exports.unenrollFromClass = async (req, res) => {
  try {
    const { studentId, classId } = req.params;

    const enrollment = await db.Enrollment.findOne({
      where: { studentId, classId }
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    await enrollment.destroy();

    res.json({
      success: true,
      message: 'Student unenrolled successfully'
    });
  } catch (error) {
    console.error('Unenroll from class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unenrolling student',
      error: error.message
    });
  }
};

// Get all students not enrolled in ANY class (available for enrollment)
exports.getStudentsNotInClass = async (req, res) => {
  try {
    // Get all student IDs that have an active enrollment in ANY class
    const activeEnrollments = await db.Enrollment.findAll({
      where: { status: 'active' },
      attributes: ['studentId']
    });
    const enrolledStudentIds = activeEnrollments.map(e => e.studentId);

    // Get all students not in that list (students with no active enrollment)
    const whereClause = {};
    if (enrolledStudentIds.length > 0) {
      whereClause.id = { [db.Sequelize.Op.notIn]: enrolledStudentIds };
    }

    const students = await db.Student.findAll({
      where: whereClause,
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['firstName', 'lastName', 'email']
      }],
      order: [[{ model: db.User, as: 'user' }, 'firstName', 'ASC']]
    });

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error('Get students not in class error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message
    });
  }
};
