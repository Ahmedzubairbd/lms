const db = require('../models');
const { Op } = require('sequelize');

// Get all teachers (admin only)
exports.getAllTeachers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, department } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (status) {
      whereClause.status = status;
    }

    if (department) {
      whereClause.department = department;
    }

    const { count, rows: teachers } = await db.Teacher.findAndCountAll({
      where: whereClause,
      include: [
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
        {
          model: db.Subject,
          as: 'subjects',
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        teachers,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get all teachers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teachers',
      error: error.message,
    });
  }
};

// Get teacher by ID
exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await db.Teacher.findByPk(req.params.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] },
        },
        {
          model: db.Subject,
          as: 'subjects',
        },
      ],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    res.json({
      success: true,
      data: teacher,
    });
  } catch (error) {
    console.error('Get teacher by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teacher',
      error: error.message,
    });
  }
};

// Update teacher (admin only)
exports.updateTeacher = async (req, res) => {
  try {
    const teacher = await db.Teacher.findByPk(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    const {
      department,
      qualification,
      specialization,
      experience,
      salary,
      status,
    } = req.body;

    await teacher.update({
      department: department !== undefined ? department : teacher.department,
      qualification: qualification !== undefined ? qualification : teacher.qualification,
      specialization: specialization !== undefined ? specialization : teacher.specialization,
      experience: experience !== undefined ? experience : teacher.experience,
      salary: salary !== undefined ? salary : teacher.salary,
      status: status || teacher.status,
    });

    const updatedTeacher = await db.Teacher.findByPk(teacher.id, {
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
      message: 'Teacher updated successfully',
      data: updatedTeacher,
    });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating teacher',
      error: error.message,
    });
  }
};

// Create teacher (admin only)
exports.createTeacher = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      employeeId,
      department,
      qualification,
      specialization,
      subjectIds,
      assignedClassId,
    } = req.body;

    // Check if user already exists
    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Get teacher role
    const teacherRole = await db.Role.findOne({ where: { name: 'teacher' } });
    if (!teacherRole) {
      return res.status(400).json({
        success: false,
        message: 'Teacher role not found',
      });
    }

    // Create user
    const user = await db.User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      roleId: teacherRole.id,
    });

    // Create teacher profile
    const teacher = await db.Teacher.create({
      userId: user.id,
      employeeId: employeeId || `TCH${Date.now()}`,
      department,
      qualification,
      specialization,
      assignedClassId,
    });

    // Assign subjects if provided
    if (subjectIds && subjectIds.length > 0) {
      const subjects = await db.Subject.findAll({
        where: { id: subjectIds },
      });
      await teacher.setSubjects(subjects);
    }

    // Fetch complete teacher data
    const createdTeacher = await db.Teacher.findByPk(teacher.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] },
        },
        {
          model: db.Subject,
          as: 'subjects',
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Teacher created successfully',
      data: createdTeacher,
    });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating teacher',
      error: error.message,
    });
  }
};

// Delete teacher (admin only)
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await db.Teacher.findByPk(req.params.id, {
      include: [{ model: db.User, as: 'user' }],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found',
      });
    }

    // Delete the teacher profile
    await teacher.destroy();

    // Optionally deactivate the user account instead of deleting
    if (teacher.user) {
      await teacher.user.update({ isActive: false });
    }

    res.json({
      success: true,
      message: 'Teacher deleted successfully',
    });
  } catch (error) {
    console.error('Delete teacher error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting teacher',
      error: error.message,
    });
  }
};

// ============ Teacher Self-Service Routes ============

// Get my classes (for logged-in teacher)
exports.getMyClasses = async (req, res) => {
  try {
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id },
      include: [
        {
          model: db.Subject,
          as: 'subjects',
          include: [{
            model: db.Class,
            as: 'classes',
          }],
        },
      ],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    // Extract unique classes from subjects
    const classesSet = new Map();
    teacher.subjects?.forEach(subject => {
      subject.classes?.forEach(cls => {
        if (!classesSet.has(cls.id)) {
          classesSet.set(cls.id, {
            ...cls.toJSON(),
            subjects: [subject.name],
          });
        } else {
          classesSet.get(cls.id).subjects.push(subject.name);
        }
      });
    });

    res.json({
      success: true,
      data: {
        teacher,
        classes: Array.from(classesSet.values()),
        subjects: teacher.subjects,
      },
    });
  } catch (error) {
    console.error('Get my classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message,
    });
  }
};

// Get my students (for logged-in teacher - students in their classes)
exports.getMyStudents = async (req, res) => {
  try {
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id },
      include: [{
        model: db.Subject,
        as: 'subjects',
        include: [{
          model: db.Class,
          as: 'classes',
        }],
      }],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    // Get all class IDs teacher is associated with
    const classIds = [];
    teacher.subjects?.forEach(subject => {
      subject.classes?.forEach(cls => {
        if (!classIds.includes(cls.id)) {
          classIds.push(cls.id);
        }
      });
    });

    if (classIds.length === 0) {
      return res.json({
        success: true,
        data: { students: [] },
      });
    }

    // Get students enrolled in these classes
    const enrollments = await db.Enrollment.findAll({
      where: { classId: { [Op.in]: classIds } },
      include: [
        {
          model: db.Student,
          as: 'student',
          include: [{
            model: db.User,
            as: 'user',
            attributes: ['firstName', 'lastName', 'email'],
          }],
        },
        {
          model: db.Class,
          as: 'class',
        },
      ],
    });

    // Organize students by class
    const studentsByClass = {};
    enrollments.forEach(enrollment => {
      const classId = enrollment.class.id;
      if (!studentsByClass[classId]) {
        studentsByClass[classId] = {
          class: enrollment.class,
          students: [],
        };
      }
      studentsByClass[classId].students.push(enrollment.student);
    });

    res.json({
      success: true,
      data: {
        studentsByClass: Object.values(studentsByClass),
        totalStudents: enrollments.length,
      },
    });
  } catch (error) {
    console.error('Get my students error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message,
    });
  }
};

// Get my subjects (for logged-in teacher)
exports.getMySubjects = async (req, res) => {
  try {
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id },
      include: [{
        model: db.Subject,
        as: 'subjects',
      }],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    res.json({
      success: true,
      data: { subjects: teacher.subjects || [] },
    });
  } catch (error) {
    console.error('Get my subjects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects',
      error: error.message,
    });
  }
};

// Get my profile (for logged-in teacher)
exports.getMyProfile = async (req, res) => {
  try {
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id },
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: { exclude: ['password'] },
        },
        {
          model: db.Subject,
          as: 'subjects',
        },
      ],
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    res.json({
      success: true,
      data: teacher,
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

// Mark attendance for a class (teacher only)
exports.markAttendance = async (req, res) => {
  try {
    const { classId, date, attendanceRecords } = req.body;

    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id }
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    // Validate class exists
    const classRecord = await db.Class.findByPk(classId);
    if (!classRecord) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    // Create or update attendance records
    const results = [];
    for (const record of attendanceRecords) {
      const [attendance, created] = await db.Attendance.findOrCreate({
        where: {
          studentId: record.studentId,
          classId,
          date,
        },
        defaults: {
          status: record.status,
          remarks: record.remarks || null,
          markedById: teacher.id,
        },
      });

      if (!created) {
        await attendance.update({
          status: record.status,
          remarks: record.remarks || null,
          markedById: teacher.id,
        });
      }

      results.push(attendance);
    }

    res.json({
      success: true,
      message: 'Attendance marked successfully',
      data: { attendance: results },
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking attendance',
      error: error.message,
    });
  }
};

// Add or update grade (teacher only)
exports.addGrade = async (req, res) => {
  try {
    const { studentId, subjectId, score, maxScore, gradeType, academicYear, term, remarks } = req.body;

    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id }
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found',
      });
    }

    // Validate student exists
    const student = await db.Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Validate subject exists
    const subject = await db.Subject.findByPk(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const grade = await db.Grade.create({
      studentId,
      subjectId,
      score,
      maxScore: maxScore || 100,
      gradeType: gradeType || 'exam',
      academicYear: academicYear || new Date().getFullYear().toString(),
      term: term || 'first',
      remarks,
      gradedById: teacher.id,
      gradedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Grade added successfully',
      data: grade,
    });
  } catch (error) {
    console.error('Add grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding grade',
      error: error.message,
    });
  }
};
