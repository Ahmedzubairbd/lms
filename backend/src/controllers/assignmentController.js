// Get assignments for a specific class (student view)
exports.getAssignmentsForClass = async (req, res) => {
  try {
    const assignments = await db.Assignment.findAll({
      where: { classId: req.params.classId, status: 'active' },
      include: [
        { model: db.Subject, as: 'subject', attributes: ['id', 'name'] },
        { model: db.Teacher, as: 'teacher', attributes: ['id'] },
      ],
      order: [['dueDate', 'ASC']],
    });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Error fetching assignments for class:', error);
    res.status(500).json({ success: false, message: 'Error fetching assignments', error: error.message });
  }
};
const db = require('../models');

// Get all assignments (admin/teacher)
exports.getAllAssignments = async (req, res) => {
  try {
    const assignments = await db.Assignment.findAll({
      include: [
        { model: db.Class, as: 'class', attributes: ['id', 'name'] },
        { model: db.Subject, as: 'subject', attributes: ['id', 'name'] },
        { model: db.Teacher, as: 'teacher', attributes: ['id'] },
      ],
      order: [['dueDate', 'ASC']],
    });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ success: false, message: 'Error fetching assignments', error: error.message });
  }
};

// Get assignment by ID
exports.getAssignmentById = async (req, res) => {
  try {
    const assignment = await db.Assignment.findByPk(req.params.id, {
      include: [
        { model: db.Class, as: 'class', attributes: ['id', 'name'] },
        { model: db.Subject, as: 'subject', attributes: ['id', 'name'] },
        { model: db.Teacher, as: 'teacher', attributes: ['id'] },
      ],
    });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    res.json({ success: true, data: assignment });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ success: false, message: 'Error fetching assignment', error: error.message });
  }
};

// Create assignment
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, classId, subjectId, teacherId, attachments, status } = req.body;
    const assignment = await db.Assignment.create({
      title,
      description,
      dueDate,
      classId,
      subjectId,
      teacherId,
      attachments,
      status: status || 'active',
    });
    res.status(201).json({ success: true, message: 'Assignment created', data: assignment });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ success: false, message: 'Error creating assignment', error: error.message });
  }
};

// Update assignment
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await db.Assignment.findByPk(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    const { title, description, dueDate, classId, subjectId, teacherId, attachments, status } = req.body;
    await assignment.update({ title, description, dueDate, classId, subjectId, teacherId, attachments, status });
    res.json({ success: true, message: 'Assignment updated', data: assignment });
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ success: false, message: 'Error updating assignment', error: error.message });
  }
};

// Delete assignment
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await db.Assignment.findByPk(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    await assignment.destroy();
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({ success: false, message: 'Error deleting assignment', error: error.message });
  }
};
