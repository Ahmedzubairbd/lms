const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');
const { authenticate, authorize, FINANCE_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get fee summary/dashboard
router.get('/summary', authorize(...FINANCE_ROLES), feeController.getFeeSummary);

// Get all fees
router.get('/', authorize(...FINANCE_ROLES), feeController.getAllFees);

// Create fee for a student
router.post('/', authorize(...FINANCE_ROLES), feeController.createFee);

// Create bulk fees for a class
router.post('/bulk', authorize(...FINANCE_ROLES), feeController.createBulkFees);

// Record payment
router.post('/payment', authorize(...FINANCE_ROLES), feeController.recordPayment);

// Get receipts for a student
router.get('/receipts/:studentId', authorize(...FINANCE_ROLES), feeController.getStudentReceipts);

module.exports = router;
