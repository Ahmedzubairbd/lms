const db = require('../models');

// Get timetable for a class
exports.getClassTimetable = async (req, res) => {
  try {
    const classData = await db.Class.findByPk(req.params.classId, {
      include: [
        {
          model: db.Subject,
          as: 'subjects',
          include: [
            {
              model: db.Teacher,
              as: 'teachers',
              include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
            },
          ],
        },
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
        },
      ],
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    res.json({
      success: true,
      data: {
        class: classData,
        schedule: classData.schedule || {},
      },
    });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetable',
      error: error.message,
    });
  }
};

// Update timetable for a class
exports.updateClassTimetable = async (req, res) => {
  try {
    const classData = await db.Class.findByPk(req.params.classId);

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found',
      });
    }

    const { schedule } = req.body;

    await classData.update({ schedule });

    res.json({
      success: true,
      message: 'Timetable updated successfully',
      data: { schedule: classData.schedule },
    });
  } catch (error) {
    console.error('Error updating timetable:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating timetable',
      error: error.message,
    });
  }
};

// Get all timetables
exports.getAllTimetables = async (req, res) => {
  try {
    const classes = await db.Class.findAll({
      where: { status: 'active' },
      include: [
        {
          model: db.Teacher,
          as: 'classTeacher',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
        },
      ],
      order: [['grade', 'ASC'], ['name', 'ASC']],
    });

    res.json({
      success: true,
      data: { classes },
    });
  } catch (error) {
    console.error('Error fetching timetables:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timetables',
      error: error.message,
    });
  }
};
