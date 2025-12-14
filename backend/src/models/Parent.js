module.exports = (sequelize, DataTypes) => {
  const Parent = sequelize.define('Parent', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    occupation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    relationship: {
      type: DataTypes.ENUM('father', 'mother', 'guardian', 'other'),
      allowNull: false,
      defaultValue: 'guardian',
    },
    workPhone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    workAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'parents',
    timestamps: true,
  });

  return Parent;
};
