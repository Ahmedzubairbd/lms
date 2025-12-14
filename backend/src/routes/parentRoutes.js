const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication and parent role
router.use(authenticate);
router.use(authorize('parent'));

// Get all children linked to this parent
router.get('/my-children', parentController.getMyChildren);

// Get specific child's details
router.get('/child/:studentId', parentController.getChildDetails);

// Get child's attendance
router.get('/child/:studentId/attendance', parentController.getChildAttendance);

// Get child's grades
router.get('/child/:studentId/grades', parentController.getChildGrades);

// Get child's timetable
router.get('/child/:studentId/timetable', parentController.getChildTimetable);

// Get child's fees and payments
router.get('/child/:studentId/fees', parentController.getChildFees);

// Announcements
router.get('/announcements', parentController.getAnnouncements);

// Messages
router.get('/messages', parentController.getMessages);
router.put('/messages/:messageId/read', parentController.markMessageRead);

// Events calendar
router.get('/events', parentController.getEvents);

module.exports = router;
