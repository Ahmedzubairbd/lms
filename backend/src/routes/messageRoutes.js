const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authenticate, authorize, ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Admin only - view all messages (should be before other routes to avoid conflicts)
router.get('/admin/all', authorize(...ADMIN_ROLES), messageController.getAllMessages);

// User's own messages
router.get('/inbox', messageController.getReceivedMessages);
router.get('/sent', messageController.getSentMessages);

// Send message (authenticated users can send)
router.post('/', messageController.sendMessage);

// Send bulk message (admin only)
router.post('/bulk', authorize(...ADMIN_ROLES), messageController.sendBulkMessage);

// Mark message as read
router.put('/:id/read', messageController.markAsRead);

// Delete message
router.delete('/:id', messageController.deleteMessage);

module.exports = router;