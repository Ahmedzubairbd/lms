const db = require('../models');

// Create grade
exports.createGrade = async (req, res) => {
  try {
    const {
      studentId,
      subjectId,
      examType,
      examName,
      score,
      maxScore,
      remarks,
      academicYear,
      term,
    } = req.body;

    // Get teacher ID from user
    const teacher = await db.Teacher.findOne({
      where: { userId: req.user.id },
    });

    if (!teacher && req.user.role.name !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only teachers can create grades',
      });
    }

    const grade = await db.Grade.create({
      studentId,
      subjectId,
      teacherId: teacher?.id || req.body.teacherId,
      examType,
      examName,
      score,
      maxScore,
      remarks,
      academicYear,
      term,
    });

    const createdGrade = await db.Grade.findByPk(grade.id, {
      include: [
        { model: db.Student, as: 'student' },
        { model: db.Subject, as: 'subject' },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Grade created successfully',
      data: createdGrade,
    });
  } catch (error) {
    console.error('Create grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating grade',
      error: error.message,
    });
  }
};

// Update grade
exports.updateGrade = async (req, res) => {
  try {
    const grade = await db.Grade.findByPk(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found',
      });
    }

    const { score, maxScore, remarks, examType, examName } = req.body;

    await grade.update({
      score: score !== undefined ? score : grade.score,
      maxScore: maxScore !== undefined ? maxScore : grade.maxScore,
      remarks: remarks !== undefined ? remarks : grade.remarks,
      examType: examType || grade.examType,
      examName: examName !== undefined ? examName : grade.examName,
    });

    const updatedGrade = await db.Grade.findByPk(grade.id, {
      include: [
        { model: db.Student, as: 'student' },
        { model: db.Subject, as: 'subject' },
      ],
    });

    res.json({
      success: true,
      message: 'Grade updated successfully',
      data: updatedGrade,
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating grade',
      error: error.message,
    });
  }
};

// Delete grade
exports.deleteGrade = async (req, res) => {
  try {
    const grade = await db.Grade.findByPk(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found',
      });
    }

    await grade.destroy();

    res.json({
      success: true,
      message: 'Grade deleted successfully',
    });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting grade',
      error: error.message,
    });
  }
};

// Mark attendance
exports.markAttendance = async (req, res) => {
  try {
    const { studentId, classId, date, status, checkInTime, remarks } = req.body;

    // Check for existing attendance
    const existing = await db.Attendance.findOne({
      where: { studentId, classId, date },
    });

    if (existing) {
      // Update existing
      await existing.update({
        status,
        checkInTime,
        remarks,
        markedBy: req.user.id,
      });

      return res.json({
        success: true,
        message: 'Attendance updated',
        data: existing,
      });
    }

    const attendance = await db.Attendance.create({
      studentId,
      classId,
      date,
      status,
      checkInTime,
      remarks,
      markedBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking attendance',
      error: error.message,
    });
  }
};

// Bulk mark attendance
exports.bulkMarkAttendance = async (req, res) => {
  try {
    const { classId, date, attendance } = req.body;

    const results = [];

    for (const record of attendance) {
      const existing = await db.Attendance.findOne({
        where: { studentId: record.studentId, classId, date },
      });

      if (existing) {
        await existing.update({
          status: record.status,
          remarks: record.remarks,
          markedBy: req.user.id,
        });
        results.push(existing);
      } else {
        const newAttendance = await db.Attendance.create({
          studentId: record.studentId,
          classId,
          date,
          status: record.status,
          remarks: record.remarks,
          markedBy: req.user.id,
        });
        results.push(newAttendance);
      }
    }

    res.json({
      success: true,
      message: `Attendance marked for ${results.length} students`,
      data: results,
    });
  } catch (error) {
    console.error('Bulk mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking bulk attendance',
      error: error.message,
    });
  }
};

// Get all subjects
exports.getAllSubjects = async (req, res) => {
  try {
    const subjects = await db.Subject.findAll({
      order: [['name', 'ASC']],
    });

    res.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    console.error('Get all subjects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects',
      error: error.message,
    });
  }
};

// Create subject
exports.createSubject = async (req, res) => {
  try {
    const { name, code, description, credits, type } = req.body;

    const existingSubject = await db.Subject.findOne({ where: { code } });
    if (existingSubject) {
      return res.status(400).json({
        success: false,
        message: 'Subject with this code already exists',
      });
    }

    const subject = await db.Subject.create({
      name,
      code,
      description,
      credits,
      type,
    });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: subject,
    });
  } catch (error) {
    console.error('Create subject error:', error);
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

    await subject.update({
      name: name || subject.name,
      code: code || subject.code,
      description: description !== undefined ? description : subject.description,
      credits: credits !== undefined ? credits : subject.credits,
      type: type || subject.type,
      status: status || subject.status,
    });

    res.json({
      success: true,
      message: 'Subject updated successfully',
      data: subject,
    });
  } catch (error) {
    console.error('Update subject error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating subject',
      error: error.message,
    });
  }
};
