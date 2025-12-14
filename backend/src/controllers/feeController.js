const db = require('../models');
const { Op } = require('sequelize');

// Get all fees
exports.getAllFees = async (req, res) => {
  try {
    const { studentId, status, term, academicYear } = req.query;
    
    const whereClause = {};
    if (studentId) whereClause.studentId = studentId;
    if (status) whereClause.status = status;
    if (term) whereClause.term = term;
    if (academicYear) whereClause.academicYear = academicYear;

    const fees = await db.Fee.findAll({
      where: whereClause,
      include: [
        {
          model: db.Student,
          as: 'student',
          include: [{ model: db.User, as: 'user', attributes: ['firstName', 'lastName'] }],
        },
        {
          model: db.FeePayment,
          as: 'payments',
        },
      ],
      order: [['dueDate', 'DESC']],
    });

    res.json({
      success: true,
      data: { fees },
    });
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching fees',
      error: error.message,
    });
  }
};

// Create fee for a student
exports.createFee = async (req, res) => {
  try {
    const { studentId, feeType, description, amount, dueDate, term, academicYear } = req.body;

    const student = await db.Student.findByPk(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const fee = await db.Fee.create({
      studentId,
      feeType,
      description,
      amount,
      dueDate,
      term,
      academicYear,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Fee created successfully',
      data: fee,
    });
  } catch (error) {
    console.error('Error creating fee:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating fee',
      error: error.message,
    });
  }
};

// Create bulk fees for a class
exports.createBulkFees = async (req, res) => {
  try {
    const { classId, feeType, description, amount, dueDate, term, academicYear } = req.body;

    // Get all students in the class
    const enrollments = await db.Enrollment.findAll({
      where: { classId, status: 'active' },
    });

    if (enrollments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No students enrolled in this class',
      });
    }

    const fees = await Promise.all(
      enrollments.map(enrollment =>
        db.Fee.create({
          studentId: enrollment.studentId,
          feeType,
          description,
          amount,
          dueDate,
          term,
          academicYear,
          createdBy: req.user.id,
        })
      )
    );

    res.status(201).json({
      success: true,
      message: `Fees created for ${fees.length} students`,
      data: { count: fees.length },
    });
  } catch (error) {
    console.error('Error creating bulk fees:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating fees',
      error: error.message,
    });
  }
};

// Record payment
exports.recordPayment = async (req, res) => {
  try {
    const { feeId, amount, paymentMethod, transactionReference, notes } = req.body;

    const fee = await db.Fee.findByPk(feeId, {
      include: [{ model: db.FeePayment, as: 'payments' }],
    });

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee not found',
      });
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const payment = await db.FeePayment.create({
      feeId,
      studentId: fee.studentId,
      amount,
      paymentDate: new Date(),
      paymentMethod,
      receiptNumber,
      transactionReference,
      notes,
      receivedBy: req.user.id,
    });

    // Update fee status
    const totalPaid = fee.payments.reduce((sum, p) => sum + parseFloat(p.amount), 0) + parseFloat(amount);
    const feeAmount = parseFloat(fee.amount);

    let newStatus = 'partial';
    if (totalPaid >= feeAmount) {
      newStatus = 'paid';
    } else if (totalPaid === 0) {
      newStatus = 'pending';
    }

    await fee.update({ status: newStatus });

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: { payment, receiptNumber },
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording payment',
      error: error.message,
    });
  }
};

// Get payment receipts for a student
exports.getStudentReceipts = async (req, res) => {
  try {
    const { studentId } = req.params;

    const payments = await db.FeePayment.findAll({
      where: { studentId },
      include: [
        {
          model: db.Fee,
          as: 'fee',
        },
        {
          model: db.User,
          as: 'receivedByUser',
          attributes: ['firstName', 'lastName'],
        },
      ],
      order: [['paymentDate', 'DESC']],
    });

    res.json({
      success: true,
      data: { payments },
    });
  } catch (error) {
    console.error('Error fetching receipts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching receipts',
      error: error.message,
    });
  }
};

// Get fee summary/dashboard
exports.getFeeSummary = async (req, res) => {
  try {
    const { academicYear, term } = req.query;

    const whereClause = {};
    if (academicYear) whereClause.academicYear = academicYear;
    if (term) whereClause.term = term;

    const fees = await db.Fee.findAll({
      where: whereClause,
      include: [{ model: db.FeePayment, as: 'payments' }],
    });

    let totalExpected = 0;
    let totalCollected = 0;
    let pendingCount = 0;
    let paidCount = 0;
    let partialCount = 0;
    let overdueCount = 0;

    fees.forEach(fee => {
      totalExpected += parseFloat(fee.amount);
      const paid = fee.payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
      totalCollected += paid;

      switch (fee.status) {
        case 'pending': pendingCount++; break;
        case 'paid': paidCount++; break;
        case 'partial': partialCount++; break;
        case 'overdue': overdueCount++; break;
      }
    });

    res.json({
      success: true,
      data: {
        totalExpected,
        totalCollected,
        outstanding: totalExpected - totalCollected,
        collectionRate: totalExpected > 0 ? ((totalCollected / totalExpected) * 100).toFixed(1) : 0,
        counts: {
          total: fees.length,
          pending: pendingCount,
          paid: paidCount,
          partial: partialCount,
          overdue: overdueCount,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching fee summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching summary',
      error: error.message,
    });
  }
};
