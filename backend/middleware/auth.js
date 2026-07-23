const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: `Role ${req.user.role} is not authorized` });
  }
  next();
};

const authorizeStudentResource = (paramName = 'studentId') => async (req, res, next) => {
  if (req.user.role === 'admin' || req.user.role === 'faculty') return next();
  if (req.user.role === 'student') {
    const studentProfile = await Student.findOne({ user: req.user._id });
    const requestedId = req.params[paramName] || req.query[paramName];
    if (studentProfile && requestedId && studentProfile._id.toString() === requestedId.toString()) {
      return next();
    }
    return res.status(403).json({ message: 'Not authorized to access this resource' });
  }
  return res.status(403).json({ message: 'Not authorized' });
};

module.exports = { protect, authorize, authorizeStudentResource };
