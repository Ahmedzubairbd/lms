const db = require('../models');
const { Op } = require('sequelize');

// Get all subjects
exports.getAllSubjects = async (req, res) => {
  try {
    const { search, type, status } = req.query;
    
    const where = {};
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
      ];
    }
    
    if (type) where.type = type;
    if (status) where.status = status;

    const subjects = await db.Subject.findAll({
      where,
      include: [
        {
          model: db.Teacher,
          as: 'teachers',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
        },
      ],
      order: [['name', 'ASC']],
    });

    res.json({
      success: true,
      data: { subjects },
    });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects',
      error: error.message,
    });
  }
};

// Get single subject
exports.getSubjectById = async (req, res) => {
  try {
    const subject = await db.Subject.findByPk(req.params.id, {
      include: [
        {
          model: db.Teacher,
          as: 'teachers',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName', 'email'] }],
        },
        {
          model: db.Class,
          as: 'classes',
        },
      ],
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    res.json({
      success: true,
      data: { subject },
    });
  } catch (error) {
    console.error('Error fetching subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subject',
      error: error.message,
    });
  }
};

// Create subject
exports.createSubject = async (req, res) => {
  try {
    const { name, code, description, credits, type, status } = req.body;

    // Check if code already exists
    const existing = await db.Subject.findOne({ where: { code } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Subject code already exists',
      });
    }

    const subject = await db.Subject.create({
      name,
      code,
      description,
      credits: credits || 1,
      type: type || 'mandatory',
      status: status || 'active',
    });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: { subject },
    });
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating subject',
      error: error.message,
    });
  }
};

// Update subject
exports.updateSubject = async (req, res) => {
  try {
    const subject = await db.Subject.findByPk(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const { name, code, description, credits, type, status } = req.body;

    // Check if new code conflicts with another subject
    if (code && code !== subject.code) {
      const existing = await db.Subject.findOne({ where: { code } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Subject code already exists',
        });
      }
    }

    await subject.update({
      name: name || subject.name,
      code: code || subject.code,
      description: description !== undefined ? description : subject.description,
      credits: credits || subject.credits,
      type: type || subject.type,
      status: status || subject.status,
    });

    res.json({
      success: true,
      message: 'Subject updated successfully',
      data: { subject },
    });
  } catch (error) {
    console.error('Error updating subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating subject',
      error: error.message,
    });
  }
};

// Delete subject
exports.deleteSubject = async (req, res) => {
  try {
    const subject = await db.Subject.findByPk(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    await subject.destroy();

    res.json({
      success: true,
      message: 'Subject deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting subject',
      error: error.message,
    });
  }
};

// Assign teacher to subject
exports.assignTeacher = async (req, res) => {
  try {
    const { teacherId } = req.body;
    const subject = await db.Subject.findByPk(req.params.id);
    const teacher = await db.Teacher.findByPk(teacherId);

    if (!subject || !teacher) {
      return res.status(404).json({
        success: false,
        message: 'Subject or teacher not found',
      });
    }

    await subject.addTeacher(teacher);

    res.json({
      success: true,
      message: 'Teacher assigned to subject successfully',
    });
  } catch (error) {
    console.error('Error assigning teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning teacher',
      error: error.message,
    });
  }
};
