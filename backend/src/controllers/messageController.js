const db = require('../models');
const { Op } = require('sequelize');

// Get all messages (admin view)
exports.getAllMessages = async (req, res) => {
  try {
    const messages = await db.Message.findAll({
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['firstName', 'lastName', 'email'],
        },
        {
          model: db.User,
          as: 'recipient',
          attributes: ['firstName', 'lastName', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 100,
    });

    res.json({
      success: true,
      data: { messages },
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message,
    });
  }
};

// Get single message by ID
exports.getMessageById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await db.Message.findOne({
      where: {
        id,
        [Op.or]: [
          { senderId: userId },
          { recipientId: userId }
        ]
      },
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['firstName', 'lastName', 'email'],
        },
        {
          model: db.User,
          as: 'recipient',
          attributes: ['firstName', 'lastName', 'email'],
        },
      ],
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    res.json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching message',
      error: error.message,
    });
  }
};

// Send message (from admin to user)
exports.sendMessage = async (req, res) => {
  try {
    const { recipientId, subject, content, attachmentUrl } = req.body;

    const recipient = await db.User.findByPk(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      });
    }

    const message = await db.Message.create({
      senderId: req.user.id,
      recipientId,
      subject,
      content,
      attachmentUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message',
      error: error.message,
    });
  }
};

// Send bulk message to multiple users
exports.sendBulkMessage = async (req, res) => {
  try {
    const { recipientIds, subject, content, targetRole, attachmentUrl } = req.body;

    let recipients = [];

    if (recipientIds && recipientIds.length > 0) {
      recipients = recipientIds;
    } else if (targetRole) {
      // Get all users with specific role
      const role = await db.Role.findOne({ where: { name: targetRole } });
      if (role) {
        const users = await db.User.findAll({
          where: { roleId: role.id, isActive: true },
          attributes: ['id'],
        });
        recipients = users.map(u => u.id);
      }
    }

    if (recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No recipients specified',
      });
    }

    const messages = await Promise.all(
      recipients.map(recipientId =>
        db.Message.create({
          senderId: req.user.id,
          recipientId,
          subject,
          content,
          attachmentUrl,
        })
      )
    );

    res.status(201).json({
      success: true,
      message: `Message sent to ${messages.length} recipients`,
      data: { count: messages.length },
    });
  } catch (error) {
    console.error('Error sending bulk message:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending messages',
      error: error.message,
    });
  }
};

// Get sent messages
exports.getSentMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await db.Message.findAll({
      where: { senderId: userId },
      include: [
        {
          model: db.User,
          as: 'recipient',
          attributes: ['firstName', 'lastName', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: { messages },
    });
  } catch (error) {
    console.error('Error fetching sent messages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message,
    });
  }
};

// Get received messages
exports.getReceivedMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await db.Message.findAll({
      where: { recipientId: userId },
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['firstName', 'lastName', 'email'],
          include: [{ model: db.Role, as: 'role', attributes: ['name'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const unreadCount = messages.filter(m => !m.isRead).length;

    res.json({
      success: true,
      data: { messages, unreadCount },
    });
  } catch (error) {
    console.error('Error fetching received messages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: error.message,
    });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const message = await db.Message.findOne({
      where: { id, recipientId: userId },
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    await message.update({ isRead: true, readAt: new Date() });

    res.json({
      success: true,
      message: 'Message marked as read',
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating message',
      error: error.message,
    });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const message = await db.Message.findByPk(id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    await message.destroy();

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting message',
      error: error.message,
    });
  }
};