const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authenticate, authorize, TEACHING_ROLES, ACADEMIC_ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// ============ Teacher Self-Service Routes (must be before :id routes) ============
// Get logged-in teacher's classes (all teaching roles)
router.get('/my-classes', authorize(...TEACHING_ROLES), teacherController.getMyClasses);

// Get logged-in teacher's students (all teaching roles)
router.get('/my-students', authorize(...TEACHING_ROLES), teacherController.getMyStudents);

// Get logged-in teacher's subjects (all teaching roles)
router.get('/my-subjects', authorize(...TEACHING_ROLES), teacherController.getMySubjects);

// Get logged-in teacher's profile (all teaching roles)
router.get('/my-profile', authorize(...TEACHING_ROLES), teacherController.getMyProfile);

// Mark attendance for a class (all teaching roles)
router.post('/mark-attendance', authorize(...TEACHING_ROLES), teacherController.markAttendance);

// Add or update a grade (all teaching roles)
router.post('/add-grade', authorize(...TEACHING_ROLES), teacherController.addGrade);

// ============ Admin/DOS Routes ============
// Get all teachers (admin and DOS only)
router.get('/', authorize(...ACADEMIC_ADMIN_ROLES), teacherController.getAllTeachers);

// Get teacher by ID (admin and DOS)
router.get('/:id', authorize(...ACADEMIC_ADMIN_ROLES), teacherController.getTeacherById);

// Update teacher (admin only)
router.put('/:id', authorize('admin'), teacherController.updateTeacher);

// Create teacher (admin only)
router.post('/', authorize('admin'), teacherController.createTeacher);

// Delete teacher (admin only)
router.delete('/:id', authorize('admin'), teacherController.deleteTeacher);

module.exports = router;
