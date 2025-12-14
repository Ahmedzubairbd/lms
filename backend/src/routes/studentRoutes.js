const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, authorize, TEACHING_ROLES, CLASS_MANAGEMENT_ROLES } = require('../middleware/auth');
const { studentValidation, uuidParam, validate } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

// ============ Student Self-Service Routes (must be before :id routes) ============
// Get logged-in student's own grades
router.get('/my-grades', authorize('student'), studentController.getMyGrades);

// Get logged-in student's own attendance
router.get('/my-attendance', authorize('student'), studentController.getMyAttendance);

// Get logged-in student's own timetable
router.get('/my-timetable', authorize('student'), studentController.getMyTimetable);

// Get logged-in student's own profile
router.get('/my-profile', authorize('student'), studentController.getMyProfile);

// ============ Admin/Teacher Routes ============
// Get all students (all teaching staff can view)
router.get('/', authorize(...TEACHING_ROLES), studentController.getAllStudents);

// Create student with user account (admin and DOS)
router.post(
  '/create',
  authorize('admin', 'dos'),
  studentController.createStudentWithUser
);

// Enroll student in class (admin and DOS)
router.post(
  '/enroll',
  authorize('admin', 'dos'),
  studentController.enrollInClass
);

// Unenroll student from class (admin and DOS)
router.delete(
  '/:studentId/unenroll/:classId',
  authorize('admin', 'dos'),
  studentController.unenrollFromClass
);

// Get students not in a specific class
router.get(
  '/not-in-class/:classId',
  authorize(...CLASS_MANAGEMENT_ROLES),
  studentController.getStudentsNotInClass
);

// Get single student
router.get('/:id', uuidParam(), validate, studentController.getStudentById);

// Update student (class management roles)
router.put(
  '/:id',
  authorize(...CLASS_MANAGEMENT_ROLES),
  uuidParam(),
  studentValidation.update,
  validate,
  studentController.updateStudent
);

// Get student grades
router.get('/:id/grades', uuidParam(), validate, studentController.getStudentGrades);

// Get student attendance
router.get('/:id/attendance', uuidParam(), validate, studentController.getStudentAttendance);

module.exports = router;
