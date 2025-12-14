const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticate, authorize, ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Public routes (all authenticated users)
router.get('/upcoming', eventController.getUpcomingEvents);
router.get('/:id', eventController.getEventById);

// Admin only routes
router.get('/', authorize(...ADMIN_ROLES), eventController.getAllEvents);
router.post('/', authorize(...ADMIN_ROLES), eventController.createEvent);
router.put('/:id', authorize(...ADMIN_ROLES), eventController.updateEvent);
router.delete('/:id', authorize(...ADMIN_ROLES), eventController.deleteEvent);

module.exports = router;
