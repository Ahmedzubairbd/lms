const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticate, authorize, TEACHING_ROLES, ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get assignments for a specific class (student view)
router.get('/class/:classId', assignmentController.getAssignmentsForClass);

// Get all assignments (admin/teacher)
router.get('/', authorize(...TEACHING_ROLES, ...ADMIN_ROLES), assignmentController.getAllAssignments);

// Get assignment by ID
router.get('/:id', authorize(...TEACHING_ROLES, ...ADMIN_ROLES), assignmentController.getAssignmentById);

// Create assignment
router.post('/', authorize(...TEACHING_ROLES, ...ADMIN_ROLES), assignmentController.createAssignment);

// Update assignment
router.put('/:id', authorize(...TEACHING_ROLES, ...ADMIN_ROLES), assignmentController.updateAssignment);

// Delete assignment
router.delete('/:id', authorize(...TEACHING_ROLES, ...ADMIN_ROLES), assignmentController.deleteAssignment);

module.exports = router;