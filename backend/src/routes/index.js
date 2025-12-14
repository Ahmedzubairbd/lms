const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const studentRoutes = require('./studentRoutes');
const classRoutes = require('./classRoutes');
const academicRoutes = require('./academicRoutes');
const subjectRoutes = require('./subjectRoutes');
const timetableRoutes = require('./timetableRoutes');
const reportRoutes = require('./reportRoutes');
const parentRoutes = require('./parentRoutes');
const teacherRoutes = require('./teacherRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/students', studentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/classes', classRoutes);
router.use('/academic', academicRoutes);
router.use('/subjects', subjectRoutes);
router.use('/timetable', timetableRoutes);
router.use('/reports', reportRoutes);
router.use('/parents', parentRoutes);
router.use('/fees', require('./feeRoutes'));
router.use('/announcements', require('./announcementRoutes'));
router.use('/messages', require('./messageRoutes'));
router.use('/events', require('./eventRoutes'));
router.use('/assignments', require('./assignmentRoutes'));

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'School Management API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
