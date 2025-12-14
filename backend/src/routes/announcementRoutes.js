const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { authenticate, authorize, ADMIN_ROLES } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Public announcements (all authenticated users)
router.get('/public', announcementController.getPublicAnnouncements);

// Admin only routes
router.get('/', authorize(...ADMIN_ROLES), announcementController.getAllAnnouncements);
router.get('/:id', announcementController.getAnnouncementById);
router.post('/', authorize(...ADMIN_ROLES), announcementController.createAnnouncement);
router.put('/:id', authorize(...ADMIN_ROLES), announcementController.updateAnnouncement);
router.delete('/:id', authorize(...ADMIN_ROLES), announcementController.deleteAnnouncement);

module.exports = router;
