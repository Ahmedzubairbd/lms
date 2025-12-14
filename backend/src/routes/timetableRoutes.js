const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const { authenticate, authorize, ACADEMIC_ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get all class timetables
router.get('/', timetableController.getAllTimetables);

// Get timetable for a specific class
router.get('/class/:classId', timetableController.getClassTimetable);

// Update timetable - admin and DOS only (class teachers can view only)
router.put('/class/:classId', authorize(...ACADEMIC_ADMIN_ROLES), timetableController.updateClassTimetable);

module.exports = router;
