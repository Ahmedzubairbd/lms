const jwt = require('jsonwebtoken');
const db = require('../models');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role?.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Register new user
exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, address, role } = req.body;

    // Check if user already exists
    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Get role
    const roleRecord = await db.Role.findOne({ where: { name: role } });
    if (!roleRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified',
      });
    }

    // Create user
    const user = await db.User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      address,
      roleId: roleRecord.id,
    });

    // Create associated profile based on role
    if (role === 'student') {
      await db.Student.create({
        userId: user.id,
        studentId: `STU${Date.now()}`,
        dateOfBirth: req.body.dateOfBirth || new Date('2000-01-01'),
        gender: req.body.gender || 'other',
      });
    } else if (['teacher', 'dos', 'class_teacher', 'headteacher', 'deputy_headteacher'].includes(role)) {
      // All teaching and academic admin roles get a Teacher profile
      await db.Teacher.create({
        userId: user.id,
        employeeId: `EMP${Date.now()}`,
        joiningDate: new Date(),
        assignedClassId: role === 'class_teacher' ? req.body.assignedClassId : null,
      });
    } else if (role === 'parent') {
      await db.Parent.create({
        userId: user.id,
      });
    }
    // Note: bursar and admin roles don't need additional profiles

    // Fetch user with role
    const userWithRole = await db.User.findByPk(user.id, {
      include: [{ model: db.Role, as: 'role' }],
      attributes: { exclude: ['password'] },
    });

    const token = generateToken(userWithRole);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userWithRole,
        token,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message,
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await db.User.findOne({
      where: { email },
      include: [{ model: db.Role, as: 'role' }],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check if active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.',
      });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Generate token
    const token = generateToken(user);

    // Remove password from response
    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message,
    });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      include: [
        { model: db.Role, as: 'role' },
        { model: db.Student, as: 'studentProfile' },
        { model: db.Teacher, as: 'teacherProfile' },
        { model: db.Parent, as: 'parentProfile' },
      ],
      attributes: { exclude: ['password'] },
    });

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message,
    });
  }
};

// Update password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await db.User.findByPk(req.user.id);

    const isValidPassword = await user.validatePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message,
    });
  }
};

// Logout (client-side token removal, but we can blacklist if needed)
exports.logout = async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};
