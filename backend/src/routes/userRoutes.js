const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize, isAdmin, isDOS } = require('../middleware/auth');
const { userValidation, uuidParam, validate } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

// Update current user's profile (must be before /:id routes)
router.put('/profile', userController.updateMyProfile);

// Get all users (Admin only)
router.get('/', authorize('admin'), userController.getAllUsers);

// Get dashboard stats (Admin and DOS)
router.get('/dashboard', authorize('admin', 'dos'), userController.getDashboardStats);

// Get single user
router.get('/:id', uuidParam(), validate, userController.getUserById);

// Update user
router.put('/:id', uuidParam(), userValidation.update, validate, userController.updateUser);

// Deactivate user (Admin only)
router.patch('/:id/deactivate', authorize('admin'), uuidParam(), validate, userController.deactivateUser);

// Activate user (Admin only)
router.patch('/:id/activate', authorize('admin'), uuidParam(), validate, userController.activateUser);

// Delete user (Admin only)
router.delete('/:id', authorize('admin'), uuidParam(), validate, userController.deleteUser);

module.exports = router;
