const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema(
  {
    faculty_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    }
  },
  { timestamps: true }
);

visitSchema.index({ faculty_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Visit', visitSchema);
