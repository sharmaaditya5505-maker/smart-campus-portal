const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, rollNumber, branch, semester, section, phone } = req.body;
    if (!name || !email || !password || !rollNumber || !branch || !semester || !section) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    const rollExists = await Student.findOne({ rollNumber });
    if (rollExists) {
      return res.status(400).json({ message: 'Roll number already registered' });
    }
    const user = await User.create({ name, email, password, role: 'student' });
    const studentProfile = await Student.create({
      user: user._id,
      rollNumber,
      branch,
      semester: Number(semester),
      section,
      phone,
    });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: studentProfile._id,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const studentProfile = user.role === 'student' ? await Student.findOne({ user: user._id }) : null;
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: studentProfile?._id,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const studentProfile = user.role === 'student' ? await Student.findOne({ user: user._id }) : null;
    res.json({ ...user.toObject(), studentId: studentProfile?._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
