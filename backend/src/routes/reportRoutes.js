const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate, authorize, TEACHING_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Dashboard stats - accessible by all
router.get('/dashboard', reportController.getDashboardStats);

// Attendance report - all teaching staff
router.get('/attendance', authorize(...TEACHING_ROLES), reportController.getAttendanceReport);

// Grade report - all teaching staff
router.get('/grades', authorize(...TEACHING_ROLES), reportController.getGradeReport);

// Student performance - admin, teachers, and the student themselves
router.get('/student/:studentId', reportController.getStudentPerformance);

module.exports = router;
