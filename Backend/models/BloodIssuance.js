const mongoose = require('mongoose');

const bloodIssuanceSchema = new mongoose.Schema({
  issuanceId: {
    type: String,
    unique: true,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  hospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital',
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
  },
  unitsIssued: {
    type: Number,
    required: true,
    min: 1,
  },
  issueDate: {
    type: Date,
    default: Date.now,
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reason: {
    type: String,
    required: true,
  },
  doctorName: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Issued', 'Returned', 'Expired'],
    default: 'Issued',
  },
}, {
  timestamps: true,
});

bloodIssuanceSchema.pre('save', async function(next) {
  if (!this.issuanceId) {
    const count = await mongoose.model('BloodIssuance').countDocuments();
    this.issuanceId = `ISS${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('BloodIssuance', bloodIssuanceSchema);