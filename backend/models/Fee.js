const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, unique: true },
    tuitionFee: { type: Number, default: 0 },
    hostelFee: { type: Number, default: 0 },
    transportFee: { type: Number, default: 0 },
    totalFee: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['paid', 'partial', 'pending'], default: 'pending' },
  },
  { timestamps: true }
);

feeSchema.pre('save', function (next) {
  this.totalFee = this.tuitionFee + this.hostelFee + this.transportFee;
  this.pendingAmount = Math.max(0, this.totalFee - this.paidAmount);
  if (this.pendingAmount === 0 && this.totalFee > 0) this.status = 'paid';
  else if (this.paidAmount > 0) this.status = 'partial';
  else this.status = 'pending';
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
