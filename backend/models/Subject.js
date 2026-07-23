const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    branch: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    credits: { type: Number, default: 4 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subject', subjectSchema);
