const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
};

// Auth validation rules
const authValidation = {
  register: [
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('role')
      .isIn(['admin', 'teacher', 'student', 'parent', 'dos', 'class_teacher', 'headteacher', 'deputy_headteacher', 'bursar'])
      .withMessage('Invalid role'),
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
};

// User validation rules
const userValidation = {
  update: [
    body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Invalid email'),
  ],
  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long'),
  ],
};

// Student validation rules
const studentValidation = {
  create: [
    body('userId').isUUID().withMessage('Valid user ID is required'),
    body('studentId').notEmpty().withMessage('Student ID is required'),
    body('dateOfBirth').isDate().withMessage('Valid date of birth is required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  ],
  update: [
    body('dateOfBirth').optional().isDate().withMessage('Valid date of birth is required'),
    body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'graduated', 'transferred'])
      .withMessage('Invalid status'),
  ],
};

// Class validation rules
const classValidation = {
  create: [
    body('name').notEmpty().withMessage('Class name is required'),
    body('grade').notEmpty().withMessage('Grade is required'),
    body('academicYear').notEmpty().withMessage('Academic year is required'),
  ],
  update: [
    body('name').optional().notEmpty().withMessage('Class name cannot be empty'),
    body('grade').optional().notEmpty().withMessage('Grade cannot be empty'),
  ],
};

// Grade validation rules
const gradeValidation = {
  create: [
    body('studentId').isUUID().withMessage('Valid student ID is required'),
    body('subjectId').isUUID().withMessage('Valid subject ID is required'),
    body('examType')
      .isIn(['quiz', 'midterm', 'final', 'assignment', 'project', 'other'])
      .withMessage('Invalid exam type'),
    body('score').isNumeric().withMessage('Score must be a number'),
    body('maxScore').isNumeric().withMessage('Max score must be a number'),
    body('academicYear').notEmpty().withMessage('Academic year is required'),
  ],
};

// Attendance validation rules
const attendanceValidation = {
  create: [
    body('studentId').isUUID().withMessage('Valid student ID is required'),
    body('classId').isUUID().withMessage('Valid class ID is required'),
    body('date').isDate().withMessage('Valid date is required'),
    body('status')
      .isIn(['present', 'absent', 'late', 'excused'])
      .withMessage('Invalid attendance status'),
  ],
  bulkCreate: [
    body('classId').isUUID().withMessage('Valid class ID is required'),
    body('date').isDate().withMessage('Valid date is required'),
    body('attendance').isArray().withMessage('Attendance must be an array'),
  ],
};

// UUID param validation
const uuidParam = (paramName = 'id') => [
  param(paramName).isUUID().withMessage(`Invalid ${paramName}`),
];

module.exports = {
  validate,
  authValidation,
  userValidation,
  studentValidation,
  classValidation,
  gradeValidation,
  attendanceValidation,
  uuidParam,
};
