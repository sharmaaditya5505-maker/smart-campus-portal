const mongoose = require('mongoose');

const calculateGrade = (total) => {
  if (total >= 90) return 'A+';
  if (total >= 80) return 'A';
  if (total >= 70) return 'B+';
  if (total >= 60) return 'B';
  if (total >= 50) return 'C';
  if (total >= 40) return 'D';
  return 'F';
};

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    internalMarks: { type: Number, default: 0, min: 0, max: 30 },
    externalMarks: { type: Number, default: 0, min: 0, max: 50 },
    practicalMarks: { type: Number, default: 0, min: 0, max: 20 },
    total: { type: Number, default: 0 },
    grade: { type: String, default: 'F' },
  },
  { timestamps: true }
);

marksSchema.pre('save', function (next) {
  this.total = this.internalMarks + this.externalMarks + this.practicalMarks;
  this.grade = calculateGrade(this.total);
  next();
});

module.exports = mongoose.model('Marks', marksSchema);
