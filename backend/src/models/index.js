const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'school_management',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const db = {};

db.Sequelize = Sequelize;
    db.Assignment = require('./Assignment')(sequelize, Sequelize);
db.sequelize = sequelize;

// Import models
db.User = require('./User')(sequelize, Sequelize);
db.Role = require('./Role')(sequelize, Sequelize);
db.Student = require('./Student')(sequelize, Sequelize);
db.Teacher = require('./Teacher')(sequelize, Sequelize);
db.Parent = require('./Parent')(sequelize, Sequelize);
db.Class = require('./Class')(sequelize, Sequelize);
db.Subject = require('./Subject')(sequelize, Sequelize);
db.Enrollment = require('./Enrollment')(sequelize, Sequelize);
db.Grade = require('./Grade')(sequelize, Sequelize);
db.Attendance = require('./Attendance')(sequelize, Sequelize);
db.Fee = require('./Fee')(sequelize, Sequelize);
db.FeePayment = require('./FeePayment')(sequelize, Sequelize);
db.Announcement = require('./Announcement')(sequelize, Sequelize);
db.Message = require('./Message')(sequelize, Sequelize);
db.Event = require('./Event')(sequelize, Sequelize);

// Define associations

// User - Role (Many-to-One)
db.User.belongsTo(db.Role, { foreignKey: 'roleId', as: 'role' });
db.Role.hasMany(db.User, { foreignKey: 'roleId', as: 'users' });

// User - Student (One-to-One)
db.User.hasOne(db.Student, { foreignKey: 'userId', as: 'studentProfile' });
db.Student.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User - Teacher (One-to-One)
db.User.hasOne(db.Teacher, { foreignKey: 'userId', as: 'teacherProfile' });
db.Teacher.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User - Parent (One-to-One)
db.User.hasOne(db.Parent, { foreignKey: 'userId', as: 'parentProfile' });
db.Parent.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// Parent - Student (One-to-Many)
db.Parent.hasMany(db.Student, { foreignKey: 'parentId', as: 'children' });
db.Student.belongsTo(db.Parent, { foreignKey: 'parentId', as: 'parent' });

// Class - Teacher (Many-to-One: Class Teacher)
db.Class.belongsTo(db.Teacher, { foreignKey: 'classTeacherId', as: 'classTeacher' });
db.Teacher.hasMany(db.Class, { foreignKey: 'classTeacherId', as: 'classes' });

// Student - Class through Enrollment (Many-to-Many)
db.Student.belongsToMany(db.Class, { through: db.Enrollment, foreignKey: 'studentId', as: 'enrolledClasses' });
db.Class.belongsToMany(db.Student, { through: db.Enrollment, foreignKey: 'classId', as: 'students' });

// Direct associations for Enrollment (needed for querying enrollments with includes)
db.Enrollment.belongsTo(db.Student, { foreignKey: 'studentId', as: 'student' });
db.Enrollment.belongsTo(db.Class, { foreignKey: 'classId', as: 'class' });
db.Student.hasMany(db.Enrollment, { foreignKey: 'studentId', as: 'enrollments' });
db.Class.hasMany(db.Enrollment, { foreignKey: 'classId', as: 'enrollments' });

// Teacher - Subject (Many-to-Many)
db.Teacher.belongsToMany(db.Subject, { through: 'TeacherSubjects', foreignKey: 'teacherId', as: 'subjects' });
db.Subject.belongsToMany(db.Teacher, { through: 'TeacherSubjects', foreignKey: 'subjectId', as: 'teachers' });

// Class - Subject (Many-to-Many)
db.Class.belongsToMany(db.Subject, { through: 'ClassSubjects', foreignKey: 'classId', as: 'subjects' });
db.Subject.belongsToMany(db.Class, { through: 'ClassSubjects', foreignKey: 'subjectId', as: 'classes' });

// Grade associations
db.Grade.belongsTo(db.Student, { foreignKey: 'studentId', as: 'student' });
db.Grade.belongsTo(db.Subject, { foreignKey: 'subjectId', as: 'subject' });
db.Grade.belongsTo(db.Teacher, { foreignKey: 'teacherId', as: 'gradedBy' });
db.Student.hasMany(db.Grade, { foreignKey: 'studentId', as: 'grades' });

// Attendance associations
db.Attendance.belongsTo(db.Student, { foreignKey: 'studentId', as: 'student' });
db.Attendance.belongsTo(db.Class, { foreignKey: 'classId', as: 'class' });
db.Student.hasMany(db.Attendance, { foreignKey: 'studentId', as: 'attendanceRecords' });

// Fee associations
db.Fee.belongsTo(db.Student, { foreignKey: 'studentId', as: 'student' });
db.Student.hasMany(db.Fee, { foreignKey: 'studentId', as: 'fees' });
db.Fee.belongsTo(db.User, { foreignKey: 'createdBy', as: 'createdByUser' });

// FeePayment associations
db.FeePayment.belongsTo(db.Fee, { foreignKey: 'feeId', as: 'fee' });
db.Fee.hasMany(db.FeePayment, { foreignKey: 'feeId', as: 'payments' });
db.FeePayment.belongsTo(db.Student, { foreignKey: 'studentId', as: 'student' });
db.Student.hasMany(db.FeePayment, { foreignKey: 'studentId', as: 'feePayments' });
db.FeePayment.belongsTo(db.User, { foreignKey: 'receivedBy', as: 'receivedByUser' });

// Announcement associations
db.Announcement.belongsTo(db.User, { foreignKey: 'createdBy', as: 'author' });
db.User.hasMany(db.Announcement, { foreignKey: 'createdBy', as: 'announcements' });

// Message associations
db.Message.belongsTo(db.User, { foreignKey: 'senderId', as: 'sender' });
db.Message.belongsTo(db.User, { foreignKey: 'recipientId', as: 'recipient' });
db.Message.belongsTo(db.Message, { foreignKey: 'parentMessageId', as: 'parentMessage' });
db.Message.hasMany(db.Message, { foreignKey: 'parentMessageId', as: 'replies' });

// Event associations
db.Event.belongsTo(db.User, { foreignKey: 'createdBy', as: 'createdByUser' });
db.User.hasMany(db.Event, { foreignKey: 'createdBy', as: 'events' });

module.exports = db;
