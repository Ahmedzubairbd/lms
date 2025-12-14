const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');
const { authenticate, authorize, TEACHING_ROLES, ACADEMIC_ADMIN_ROLES } = require('../middleware/auth');
const { gradeValidation, attendanceValidation, uuidParam, validate } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

// ============ SUBJECTS ============
router.get('/subjects', academicController.getAllSubjects);
router.post('/subjects', authorize(...ACADEMIC_ADMIN_ROLES), academicController.createSubject);
router.put('/subjects/:id', authorize(...ACADEMIC_ADMIN_ROLES), uuidParam(), validate, academicController.updateSubject);

// ============ GRADES ============
router.post(
  '/grades',
  authorize(...TEACHING_ROLES),
  gradeValidation.create,
  validate,
  academicController.createGrade
);
router.put('/grades/:id', authorize(...TEACHING_ROLES), uuidParam(), validate, academicController.updateGrade);
router.delete('/grades/:id', authorize(...TEACHING_ROLES), uuidParam(), validate, academicController.deleteGrade);

// ============ ATTENDANCE ============
router.post(
  '/attendance',
  authorize(...TEACHING_ROLES),
  attendanceValidation.create,
  validate,
  academicController.markAttendance
);
router.post(
  '/attendance/bulk',
  authorize(...TEACHING_ROLES),
  attendanceValidation.bulkCreate,
  validate,
  academicController.bulkMarkAttendance
);

module.exports = router;
