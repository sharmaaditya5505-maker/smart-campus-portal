const Attendance = require('../models/Attendance');
const parseLocalDate = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

exports.getAttendance = async (req, res) => {
  try {
    const { studentId, subjectId, month, year, date } = req.query;
    const filter = {};
    if (studentId) filter.student = studentId;
    if (subjectId) filter.subject = subjectId;
    if (date) {
      const start = parseLocalDate(date);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    } else if (month && year) {
      const y = Number(year);
      const m = Number(month);
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }
    const records = await Attendance.find(filter)
      .populate('student', 'rollNumber')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .populate('subject', 'name code')
      .populate('faculty', 'name')
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markAttendance = async (req, res) => {
  try {
    const { student, subject, date, status } = req.body;
    if (!student || !subject || !date || !status) {
      return res.status(400).json({ message: 'Student, subject, date, and status are required' });
    }
    const parsedDate = parseLocalDate(date);
    const record = await Attendance.findOneAndUpdate(
      { student, subject, date: parsedDate },
      { student, subject, faculty: req.user._id, date: parsedDate, status },
      { upsert: true, new: true, runValidators: true }
    )
      .populate('student', 'rollNumber')
      .populate('subject', 'name code');
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.bulkMarkAttendance = async (req, res) => {
  try {
    const { subject, date, records } = req.body;
    if (!subject || !date || !records?.length) {
      return res.status(400).json({ message: 'Subject, date, and records are required' });
    }
    const results = [];
    for (const item of records) {
      const parsedDate = parseLocalDate(date);
      const record = await Attendance.findOneAndUpdate(
        { student: item.student, subject, date: parsedDate },
        { student: item.student, subject, faculty: req.user._id, date: parsedDate, status: item.status },
        { upsert: true, new: true, runValidators: true }
      );
      results.push(record);
    }
    res.status(201).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find({ student: studentId }).populate('subject', 'name code');
    const bySubject = {};
    records.forEach((r) => {
      const key = r.subject._id.toString();
      if (!bySubject[key]) {
        bySubject[key] = { subject: r.subject, present: 0, absent: 0, total: 0 };
      }
      bySubject[key].total++;
      if (r.status === 'present') bySubject[key].present++;
      else bySubject[key].absent++;
    });
    const report = Object.values(bySubject).map((item) => ({
      ...item,
      percentage: item.total ? Math.round((item.present / item.total) * 100) : 0,
    }));
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await record.deleteOne();
    res.json({ message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
