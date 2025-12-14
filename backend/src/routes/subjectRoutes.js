const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const { authenticate, authorize, ACADEMIC_ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get all subjects - accessible by all authenticated users
router.get('/', subjectController.getAllSubjects);

// Get single subject
router.get('/:id', subjectController.getSubjectById);

// Create subject - admin and DOS
router.post('/', authorize(...ACADEMIC_ADMIN_ROLES), subjectController.createSubject);

// Update subject - admin and DOS
router.put('/:id', authorize(...ACADEMIC_ADMIN_ROLES), subjectController.updateSubject);

// Delete subject - admin only
router.delete('/:id', authorize('admin'), subjectController.deleteSubject);

// Assign teacher to subject - admin and DOS
router.post('/:id/assign-teacher', authorize(...ACADEMIC_ADMIN_ROLES), subjectController.assignTeacher);

module.exports = router;
