const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authValidation, userValidation, validate } = require('../middleware/validation');

// Public routes
router.post('/register', authValidation.register, validate, authController.register);
router.post('/login', authValidation.login, validate, authController.login);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);
router.put(
  '/change-password',
  authenticate,
  userValidation.changePassword,
  validate,
  authController.changePassword
);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
