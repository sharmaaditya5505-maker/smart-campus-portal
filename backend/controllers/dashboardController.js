const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Fee = require('../models/Fee');
const Notice = require('../models/Notice');
const Subject = require('../models/Subject');
const User = require('../models/User');

exports.getDashboardStats = async (req, res) => {
  try {
    const [students, faculty, subjects, notices, fees] = await Promise.all([
      Student.countDocuments(),
      User.countDocuments({ role: 'faculty' }),
      Subject.countDocuments(),
      Notice.countDocuments(),
      Fee.find(),
    ]);

    const totalFeeCollected = fees.reduce((sum, f) => sum + f.paidAmount, 0);
    const totalPending = fees.reduce((sum, f) => sum + f.pendingAmount, 0);
    const paidCount = fees.filter((f) => f.status === 'paid').length;
    const pendingCount = fees.filter((f) => f.status !== 'paid').length;

    const attendanceRecords = await Attendance.find();
    const presentCount = attendanceRecords.filter((a) => a.status === 'present').length;
    const attendanceRate = attendanceRecords.length
      ? Math.round((presentCount / attendanceRecords.length) * 100)
      : 0;

    const marksRecords = await Marks.find();
    const avgScore = marksRecords.length
      ? Math.round(marksRecords.reduce((sum, m) => sum + m.total, 0) / marksRecords.length)
      : 0;

    res.json({
      students,
      faculty,
      subjects,
      notices,
      totalFeeCollected,
      totalPending,
      paidCount,
      pendingCount,
      attendanceRate,
      avgScore,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const [attendance, marks, fee, notices, student] = await Promise.all([
      Attendance.find({ student: studentId }).populate('subject', 'name code'),
      Marks.find({ student: studentId }).populate('subject', 'name code'),
      Fee.findOne({ student: studentId }),
      Notice.find().sort({ date: -1 }).limit(5).populate('createdBy', 'name'),
      Student.findById(studentId),
    ]);

    const present = attendance.filter((a) => a.status === 'present').length;
    const attendanceRate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
    const avgScore = marks.length ? Math.round(marks.reduce((s, m) => s + m.total, 0) / marks.length) : 0;

    const subjectAttendance = {};
    attendance.forEach((a) => {
      const name = a.subject?.name || 'Unknown';
      if (!subjectAttendance[name]) subjectAttendance[name] = { present: 0, total: 0 };
      subjectAttendance[name].total += 1;
      if (a.status === 'present') subjectAttendance[name].present += 1;
    });
    const attendanceBySubject = Object.entries(subjectAttendance).map(([subject, data]) => ({
      subject,
      percentage: Math.round((data.present / data.total) * 100),
    }));

    res.json({
      attendanceRate,
      avgScore,
      marks,
      fee,
      notices,
      attendanceCount: attendance.length,
      attendanceBySubject,
      marksChart: marks.map((m) => ({ subject: m.subject?.name, total: m.total, grade: m.grade })),
      student,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFacultyDashboard = async (req, res) => {
  try {
    const facultyId = req.user._id;
    const [subjects, attendanceRecords, marksRecords] = await Promise.all([
      Subject.find({ faculty: facultyId }),
      Attendance.find({ faculty: facultyId }),
      Marks.find().populate({ path: 'subject', match: { faculty: facultyId }, select: 'name' }),
    ]);

    const relevantMarks = marksRecords.filter((m) => m.subject);
    const present = attendanceRecords.filter((a) => a.status === 'present').length;
    const attendanceRate = attendanceRecords.length
      ? Math.round((present / attendanceRecords.length) * 100)
      : 0;
    const avgScore = relevantMarks.length
      ? Math.round(relevantMarks.reduce((s, m) => s + m.total, 0) / relevantMarks.length)
      : 0;

    res.json({
      subjects: subjects.length,
      attendanceMarked: attendanceRecords.length,
      attendanceRate,
      avgScore,
      subjectList: subjects.map((s) => s.name),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
