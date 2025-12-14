const jwt = require('jsonwebtoken');
const db = require('../models');

// Verify JWT token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await db.User.findByPk(decoded.id, {
      include: [{ model: db.Role, as: 'role' }],
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.',
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

// Role-based authorization
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. No role assigned.',
      });
    }

    const userRole = req.user.role.name;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
      });
    }

    next();
  };
};

// Role hierarchy helper - defines what roles can access teacher-level features
const ADMIN_ROLES = ['admin', 'headteacher', 'deputy_headteacher']; // Super admin roles
const TEACHING_ROLES = ['admin', 'headteacher', 'deputy_headteacher', 'dos', 'class_teacher', 'teacher'];
const ACADEMIC_ADMIN_ROLES = ['admin', 'headteacher', 'deputy_headteacher', 'dos']; // Can manage all academic data
const CLASS_MANAGEMENT_ROLES = ['admin', 'headteacher', 'deputy_headteacher', 'dos', 'class_teacher']; // Can manage class-level data
const FINANCE_ROLES = ['admin', 'headteacher', 'bursar']; // Can manage finance data

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (!ADMIN_ROLES.includes(req.user.role.name)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.',
    });
  }
  next();
};

// Check if user is DOS (Director of Studies) or Admin
const isDOS = (req, res, next) => {
  if (!ACADEMIC_ADMIN_ROLES.includes(req.user.role.name)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Director of Studies or Admin only.',
    });
  }
  next();
};

// Check if user can manage class-level data (admin, dos, or class_teacher)
const canManageClass = (req, res, next) => {
  if (!CLASS_MANAGEMENT_ROLES.includes(req.user.role.name)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Class Teacher, DOS, or Admin only.',
    });
  }
  next();
};

// Check if user is teacher (includes all teaching roles)
const isTeacher = (req, res, next) => {
  if (!TEACHING_ROLES.includes(req.user.role.name)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Teaching staff only.',
    });
  }
  next();
};

// Check if user is class teacher
const isClassTeacher = (req, res, next) => {
  const role = req.user.role.name;
  if (role !== 'class_teacher' && role !== 'admin' && role !== 'dos') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Class Teacher, DOS, or Admin only.',
    });
  }
  next();
};

// Check if user is student
const isStudent = (req, res, next) => {
  if (req.user.role.name !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Students only.',
    });
  }
  next();
};

// Check if user is parent
const isParent = (req, res, next) => {
  if (req.user.role.name !== 'parent') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Parents only.',
    });
  }
  next();
};

// Helper to check if user has any of the specified roles
const hasRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role.name)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`,
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authorize,
  isAdmin,
  isDOS,
  canManageClass,
  isTeacher,
  isClassTeacher,
  isStudent,
  isParent,
  hasRole,
  ADMIN_ROLES,
  TEACHING_ROLES,
  ACADEMIC_ADMIN_ROLES,
  CLASS_MANAGEMENT_ROLES,
  FINANCE_ROLES,
};
