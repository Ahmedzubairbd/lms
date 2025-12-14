module.exports = (sequelize, DataTypes) => {
  const Grade = sequelize.define('Grade', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'students',
        key: 'id',
      },
    },
    subjectId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'subjects',
        key: 'id',
      },
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'teachers',
        key: 'id',
      },
    },
    examType: {
      type: DataTypes.ENUM('quiz', 'midterm', 'final', 'assignment', 'project', 'other'),
      allowNull: false,
    },
    examName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    maxScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 100,
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Letter grade (A, B, C, etc.)',
    },
    percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    gradedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    term: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Term/Semester',
    },
  }, {
    tableName: 'grades',
    timestamps: true,
    hooks: {
      beforeSave: (grade) => {
        // Calculate percentage
        if (grade.score && grade.maxScore) {
          grade.percentage = (grade.score / grade.maxScore) * 100;
        }
        // Calculate letter grade
        if (grade.percentage) {
          if (grade.percentage >= 90) grade.grade = 'A+';
          else if (grade.percentage >= 80) grade.grade = 'A';
          else if (grade.percentage >= 70) grade.grade = 'B';
          else if (grade.percentage >= 60) grade.grade = 'C';
          else if (grade.percentage >= 50) grade.grade = 'D';
          else grade.grade = 'F';
        }
      },
    },
  });

  return Grade;
};
