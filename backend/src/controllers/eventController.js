const db = require('../models');
const { Op } = require('sequelize');

// Get all events
exports.getAllEvents = async (req, res) => {
  try {
    const { eventType, month, year, targetAudience } = req.query;

    const whereClause = {};
    if (eventType) whereClause.eventType = eventType;
    if (targetAudience) whereClause.targetAudience = targetAudience;

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      whereClause.startDate = {
        [Op.between]: [startDate, endDate],
      };
    }

    const events = await db.Event.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'createdByUser',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['startDate', 'ASC'], ['startTime', 'ASC']],
    });

    res.json({
      success: true,
      data: { events },
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message,
    });
  }
};

// Create event
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      startTime,
      endTime,
      location,
      targetAudience,
      isAllDay,
      isRecurring,
      color,
    } = req.body;

    const event = await db.Event.create({
      title,
      description,
      eventType: eventType || 'other',
      startDate,
      endDate: endDate || startDate,
      startTime,
      endTime,
      location,
      targetAudience: targetAudience || 'all',
      isAllDay: isAllDay || false,
      isRecurring: isRecurring || false,
      color,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message,
    });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      startTime,
      endTime,
      location,
      targetAudience,
      isAllDay,
      isRecurring,
      color,
    } = req.body;

    const event = await db.Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    await event.update({
      title,
      description,
      eventType,
      startDate,
      endDate,
      startTime,
      endTime,
      location,
      targetAudience,
      isAllDay,
      isRecurring,
      color,
    });

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event,
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message,
    });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await db.Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    await event.destroy();

    res.json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message,
    });
  }
};

// Get upcoming events
exports.getUpcomingEvents = async (req, res) => {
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

    const events = await db.Event.findAll({
      where: {
        targetAudience: { [Op.in]: audienceFilter },
        startDate: { [Op.gte]: today },
      },
      include: [
        {
          model: db.User,
          as: 'createdByUser',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['startDate', 'ASC'], ['startTime', 'ASC']],
      limit: 10,
    });

    res.json({
      success: true,
      data: { events },
    });
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message,
    });
  }
};

// Get event by ID
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await db.Event.findByPk(id, {
      include: [
        {
          model: db.User,
          as: 'createdByUser',
          attributes: ['firstName', 'lastName'],
        },
      ],
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message,
    });
  }
};

// Move module.exports to the END
module.exports = {
  getAllEvents: exports.getAllEvents,
  createEvent: exports.createEvent,
  updateEvent: exports.updateEvent,
  deleteEvent: exports.deleteEvent,
  getUpcomingEvents: exports.getUpcomingEvents,
  getEventById: exports.getEventById,
};