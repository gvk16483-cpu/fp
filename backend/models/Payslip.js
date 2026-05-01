const mongoose = require('mongoose');

const payslipSchema = new mongoose.Schema(
  {
    faculty_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true
    },
    month: {
      type: String,
      required: true
    },
    approved_visits: {
      type: Number,
      required: true
    },
    total_amount: {
      type: Number,
      required: true
    },
    file_path: {
      type: String,
      required: true
    },
    visit_dates: [
      {
        type: Date
      }
    ],
    generated_by_admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true
    }
  },
  { timestamps: true }
);

payslipSchema.index({ faculty_id: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Payslip', payslipSchema);
