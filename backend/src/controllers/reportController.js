const db = require('../models');
const { Op } = require('sequelize');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalSubjects,
      activeStudents,
      recentAttendance,
    ] = await Promise.all([
      db.Student.count(),
      db.Teacher.count(),
      db.Class.count({ where: { status: 'active' } }),
      db.Subject.count({ where: { status: 'active' } }),
      db.Student.count({ where: { status: 'active' } }),
      db.Attendance.findAll({
        where: {
          date: {
            [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
          },
        },
        attributes: ['status', [db.sequelize.fn('COUNT', '*'), 'count']],
        group: ['status'],
      }),
    ]);

    // Calculate attendance rate
    const attendanceStats = recentAttendance.reduce((acc, item) => {
      acc[item.status] = parseInt(item.get('count'));
      return acc;
    }, {});

    const totalAttendance = Object.values(attendanceStats).reduce((a, b) => a + b, 0);
    const presentCount = attendanceStats.present || 0;
    const attendanceRate = totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalTeachers,
          totalClasses,
          totalSubjects,
          activeStudents,
          attendanceRate: parseFloat(attendanceRate),
        },
        attendanceStats,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message,
    });
  }
};

// Get attendance report
exports.getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate, classId } = req.query;
    
    const where = {};
    
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }
    
    if (classId) {
      where.classId = classId;
    }

    // Daily attendance counts
    const dailyAttendance = await db.Attendance.findAll({
      where,
      attributes: [
        'date',
        'status',
        [db.sequelize.fn('COUNT', '*'), 'count'],
      ],
      group: ['date', 'status'],
      order: [['date', 'ASC']],
    });

    // Format data for charts
    const dateMap = {};
    dailyAttendance.forEach(record => {
      const date = record.date;
      if (!dateMap[date]) {
        dateMap[date] = { date, present: 0, absent: 0, late: 0, excused: 0 };
      }
      dateMap[date][record.status] = parseInt(record.get('count'));
    });

    const chartData = Object.values(dateMap);

    res.json({
      success: true,
      data: { chartData },
    });
  } catch (error) {
    console.error('Error fetching attendance report:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance report',
      error: error.message,
    });
  }
};

// Get grade report
exports.getGradeReport = async (req, res) => {
  try {
    const { classId, subjectId, term } = req.query;

    const where = {};
    if (subjectId) where.subjectId = subjectId;
    if (term) where.term = term;

    const grades = await db.Grade.findAll({
      where,
      include: [
        {
          model: db.Student,
          as: 'student',
          include: [
            { model: db.User, as: 'user', attributes: ['firstName', 'lastName'] },
          ],
        },
        {
          model: db.Subject,
          as: 'subject',
          attributes: ['name', 'code'],
        },
      ],
    });

    // Calculate grade distribution
    const distribution = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    grades.forEach(grade => {
      const score = grade.score;
      if (score >= 90) distribution.A++;
      else if (score >= 80) distribution.B++;
      else if (score >= 70) distribution.C++;
      else if (score >= 60) distribution.D++;
      else distribution.F++;
    });

    // Calculate average by subject
    const subjectAverages = {};
    grades.forEach(grade => {
      const subjectName = grade.subject?.name || 'Unknown';
      if (!subjectAverages[subjectName]) {
        subjectAverages[subjectName] = { total: 0, count: 0 };
      }
      subjectAverages[subjectName].total += grade.score;
      subjectAverages[subjectName].count++;
    });

    const averagesBySubject = Object.entries(subjectAverages).map(([name, data]) => ({
      subject: name,
      average: (data.total / data.count).toFixed(1),
    }));

    res.json({
      success: true,
      data: {
        grades,
        distribution,
        averagesBySubject,
        totalGrades: grades.length,
        overallAverage: grades.length > 0
          ? (grades.reduce((sum, g) => sum + g.score, 0) / grades.length).toFixed(1)
          : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching grade report:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching grade report',
      error: error.message,
    });
  }
};

// Get student performance report
exports.getStudentPerformance = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await db.Student.findByPk(studentId, {
      include: [
        { model: db.User, as: 'user', attributes: ['firstName', 'lastName', 'email'] },
        {
          model: db.Grade,
          as: 'grades',
          include: [{ model: db.Subject, as: 'subject' }],
        },
        {
          model: db.Attendance,
          as: 'attendanceRecords',
          limit: 30,
          order: [['date', 'DESC']],
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Calculate attendance summary
    const attendanceSummary = student.attendanceRecords.reduce((acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {});

    // Calculate grade average
    const gradeAverage = student.grades.length > 0
      ? (student.grades.reduce((sum, g) => sum + g.score, 0) / student.grades.length).toFixed(1)
      : null;

    res.json({
      success: true,
      data: {
        student,
        attendanceSummary,
        gradeAverage,
        totalClasses: student.attendanceRecords.length,
      },
    });
  } catch (error) {
    console.error('Error fetching student performance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student performance',
      error: error.message,
    });
  }
};
