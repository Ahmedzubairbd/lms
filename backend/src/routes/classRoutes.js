const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const { authenticate, authorize, TEACHING_ROLES, ACADEMIC_ADMIN_ROLES } = require('../middleware/auth');
const { classValidation, uuidParam, validate } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

// Get all classes
router.get('/', classController.getAllClasses);

// Get single class
router.get('/:id', uuidParam(), validate, classController.getClassById);

// Get students in a class (all teaching staff)
router.get('/:id/students', authorize(...TEACHING_ROLES), uuidParam(), validate, classController.getClassStudents);

// Create class (Admin and DOS)
router.post(
  '/',
  authorize(...ACADEMIC_ADMIN_ROLES),
  classValidation.create,
  validate,
  classController.createClass
);

// Update class (Admin and DOS)
router.put(
  '/:id',
  authorize(...ACADEMIC_ADMIN_ROLES),
  uuidParam(),
  classValidation.update,
  validate,
  classController.updateClass
);

// Delete class (Admin only)
router.delete('/:id', authorize('admin'), uuidParam(), validate, classController.deleteClass);

// Get subjects in a class (all teaching staff)
router.get('/:id/subjects', authorize(...TEACHING_ROLES), uuidParam(), validate, classController.getClassSubjects);

// Get subjects NOT in a class (for adding)
router.get('/:id/subjects-available', authorize(...ACADEMIC_ADMIN_ROLES), uuidParam(), validate, classController.getSubjectsNotInClass);

// Add subject to class (Admin and DOS)
router.post('/:id/subjects', authorize(...ACADEMIC_ADMIN_ROLES), uuidParam(), validate, classController.addSubjectToClass);

// Remove subject from class (Admin and DOS)
router.delete('/:id/subjects/:subjectId', authorize(...ACADEMIC_ADMIN_ROLES), uuidParam(), validate, classController.removeSubjectFromClass);

// Get class attendance (all teaching staff)
router.get('/:id/attendance', authorize(...TEACHING_ROLES), uuidParam(), validate, classController.getClassAttendance);

module.exports = router;
