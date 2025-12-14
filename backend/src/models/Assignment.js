module.exports = (sequelize, DataTypes) => {
  const Assignment = sequelize.define('Assignment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    classId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'classes', key: 'id' },
    },
    subjectId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'subjects', key: 'id' },
    },
    teacherId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'teachers', key: 'id' },
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'archived', 'closed'),
      defaultValue: 'active',
    },
  }, {
    tableName: 'assignments',
    timestamps: true,
  });

  return Assignment;
};
