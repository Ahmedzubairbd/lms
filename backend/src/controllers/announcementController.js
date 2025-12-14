const db = require('../models');
const { Op } = require('sequelize');

// Get all announcements (admin)
exports.getAllAnnouncements = async (req, res) => {
  try {
    const { type, targetAudience, isActive } = req.query;

    const whereClause = {};
    if (type) whereClause.type = type;
    if (targetAudience) whereClause.targetAudience = targetAudience;
    if (isActive !== undefined) whereClause.isActive = isActive === 'true';

    const announcements = await db.Announcement.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'author',
          attributes: ['firstName', 'lastName', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: { announcements },
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcements',
      error: error.message,
    });
  }
};

// Get single announcement by ID
exports.getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await db.Announcement.findByPk(id, {
      include: [
        {
          model: db.User,
          as: 'author',
          attributes: ['firstName', 'lastName', 'email'],
        },
      ],
    });
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }
    res.json({
      success: true,
      data: announcement,
    });
  } catch (error) {
    console.error('Error fetching announcement by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcement',
      error: error.message,
    });
  }
};

// Create announcement
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, type, targetAudience, priority, publishDate, expiryDate, attachmentUrl } = req.body;

    const announcement = await db.Announcement.create({
      title,
      content,
      type: type || 'general',
      targetAudience: targetAudience || 'all',
      priority: priority || 'normal',
      publishDate: publishDate || new Date(),
      expiryDate,
      attachmentUrl,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement,
    });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating announcement',
      error: error.message,
    });
  }
};

// Update announcement
exports.updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, type, targetAudience, priority, publishDate, expiryDate, isActive, attachmentUrl } = req.body;

    const announcement = await db.Announcement.findByPk(id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    await announcement.update({
      title,
      content,
      type,
      targetAudience,
      priority,
      publishDate,
      expiryDate,
      isActive,
      attachmentUrl,
    });

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: announcement,
    });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating announcement',
      error: error.message,
    });
  }
};

// Delete announcement
exports.deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await db.Announcement.findByPk(id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    await announcement.destroy();

    res.json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting announcement',
      error: error.message,
    });
  }
};

// Get public announcements (for all users)
exports.getPublicAnnouncements = async (req, res) => {
  try {
    const today = new Date();
    const userRole = req.user?.role?.name || 'all';

    // Map role to audience
    let audienceFilter = ['all'];
    if (userRole === 'student') audienceFilter.push('students');
    else if (userRole === 'parent') audienceFilter.push('parents');
    else if (['teacher', 'class_teacher'].includes(userRole)) audienceFilter.push('teachers');
    else if (['admin', 'headteacher', 'deputy_headteacher', 'dos', 'bursar'].includes(userRole)) {
      audienceFilter = ['all', 'students', 'parents', 'teachers', 'staff'];
    }

    const announcements = await db.Announcement.findAll({
      where: {
        isActive: true,
        targetAudience: { [Op.in]: audienceFilter },
        publishDate: { [Op.lte]: today },
        [Op.or]: [
          { expiryDate: null },
          { expiryDate: { [Op.gte]: today } },
        ],
      },
      include: [
        {
          model: db.User,
          as: 'author',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['priority', 'DESC'], ['publishDate', 'DESC']],
      limit: 20,
    });

    res.json({
      success: true,
      data: { announcements },
    });
  } catch (error) {
    console.error('Error fetching public announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcements',
      error: error.message,
    });
  }
};