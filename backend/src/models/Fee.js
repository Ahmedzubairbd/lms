module.exports = (sequelize, DataTypes) => {
  const Fee = sequelize.define('Fee', {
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
    feeType: {
      type: DataTypes.ENUM('tuition', 'exam', 'transport', 'meals', 'uniform', 'books', 'other'),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    term: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'e.g., Term 1, Term 2, Term 3',
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'e.g., 2025',
    },
    status: {
      type: DataTypes.ENUM('pending', 'partial', 'paid', 'overdue'),
      defaultValue: 'pending',
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  }, {
    tableName: 'fees',
    timestamps: true,
  });

  return Fee;
};
