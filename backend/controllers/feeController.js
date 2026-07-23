const Fee = require('../models/Fee');

exports.getFees = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const fees = await Fee.find(filter)
      .populate('student', 'rollNumber branch semester')
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeeByStudent = async (req, res) => {
  try {
    const fee = await Fee.findOne({ student: req.params.studentId })
      .populate('student', 'rollNumber branch semester')
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    res.json(fee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createFee = async (req, res) => {
  try {
    const existing = await Fee.findOne({ student: req.body.student });
    if (existing) {
      return res.status(400).json({ message: 'Fee record already exists for this student' });
    }
    const fee = await Fee.create(req.body);
    const populated = await Fee.findById(fee._id)
      .populate('student', 'rollNumber branch semester')
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateFee = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });

    const { tuitionFee, hostelFee, transportFee, paidAmount } = req.body;
    if (tuitionFee !== undefined) fee.tuitionFee = tuitionFee;
    if (hostelFee !== undefined) fee.hostelFee = hostelFee;
    if (transportFee !== undefined) fee.transportFee = transportFee;
    if (paidAmount !== undefined) fee.paidAmount = paidAmount;

    const total = fee.tuitionFee + fee.hostelFee + fee.transportFee;
    if (fee.paidAmount > total) {
      return res.status(400).json({ message: 'Paid amount cannot exceed total fee' });
    }
    if (fee.paidAmount < 0) {
      return res.status(400).json({ message: 'Paid amount cannot be negative' });
    }

    await fee.save();
    const populated = await Fee.findById(fee._id)
      .populate('student', 'rollNumber branch semester')
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.recordPayment = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Payment amount must be greater than zero' });
    }
    if (fee.paidAmount + amount > fee.totalFee) {
      return res.status(400).json({ message: 'Payment exceeds remaining fee balance' });
    }
    fee.paidAmount += amount;
    await fee.save();
    const populated = await Fee.findById(fee._id)
      .populate('student', 'rollNumber branch semester')
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteFee = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    await fee.deleteOne();
    res.json({ message: 'Fee record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
