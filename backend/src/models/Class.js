module.exports = (sequelize, DataTypes) => {
  const Class = sequelize.define('Class', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    section: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    grade: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Grade level (e.g., 1, 2, 10, etc.)',
    },
    academicYear: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Academic year (e.g., 2024-2025)',
    },
    room: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    classTeacherId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'teachers',
        key: 'id',
      },
    },
    schedule: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Weekly schedule in JSON format',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
    },
  }, {
    tableName: 'classes',
    timestamps: true,
  });

  return Class;
};
