const Marks = require('../models/Marks');

exports.getMarks = async (req, res) => {
  try {
    const { studentId, subjectId } = req.query;
    const filter = {};
    if (studentId) filter.student = studentId;
    if (subjectId) filter.subject = subjectId;
    const marks = await Marks.find(filter)
      .populate('student', 'rollNumber')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .populate('subject', 'name code')
      .sort({ createdAt: -1 });
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createMarks = async (req, res) => {
  try {
    const { student, subject, internalMarks, externalMarks, practicalMarks } = req.body;
    const existing = await Marks.findOne({ student, subject });
    let record;
    if (existing) {
      existing.internalMarks = internalMarks ?? existing.internalMarks;
      existing.externalMarks = externalMarks ?? existing.externalMarks;
      existing.practicalMarks = practicalMarks ?? existing.practicalMarks;
      record = await existing.save();
    } else {
      record = await Marks.create({ student, subject, internalMarks, externalMarks, practicalMarks });
    }
    const populated = await Marks.findById(record._id)
      .populate('student', 'rollNumber')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .populate('subject', 'name code');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMarks = async (req, res) => {
  try {
    const marks = await Marks.findById(req.params.id);
    if (!marks) return res.status(404).json({ message: 'Marks record not found' });
    const { internalMarks, externalMarks, practicalMarks } = req.body;
    if (internalMarks !== undefined) marks.internalMarks = internalMarks;
    if (externalMarks !== undefined) marks.externalMarks = externalMarks;
    if (practicalMarks !== undefined) marks.practicalMarks = practicalMarks;
    await marks.save();
    const populated = await Marks.findById(marks._id)
      .populate('student', 'rollNumber')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .populate('subject', 'name code');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMarks = async (req, res) => {
  try {
    const marks = await Marks.findById(req.params.id);
    if (!marks) return res.status(404).json({ message: 'Marks record not found' });
    await marks.deleteOne();
    res.json({ message: 'Marks record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentResult = async (req, res) => {
  try {
    const marks = await Marks.find({ student: req.params.studentId }).populate('subject', 'name code credits');
    const totalCredits = marks.reduce((sum, m) => sum + (m.subject?.credits || 0), 0);
    const avgTotal = marks.length ? marks.reduce((sum, m) => sum + m.total, 0) / marks.length : 0;
    res.json({ marks, totalCredits, averageScore: Math.round(avgTotal * 100) / 100 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
