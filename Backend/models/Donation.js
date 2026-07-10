const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donationId: {
    type: String,
    unique: true,
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor',
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
  },
  units: {
    type: Number,
    required: true,
    min: 1,
  },
  donationDate: {
    type: Date,
    default: Date.now,
  },
  collectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  healthCheckup: {
    hemoglobin: Number,
    bloodPressure: String,
    temperature: Number,
    isHealthy: Boolean,
  },
  notes: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Completed', 'Pending', 'Cancelled'],
    default: 'Completed',
  },
}, {
  timestamps: true,
});

donationSchema.pre('save', async function(next) {
  if (!this.donationId) {
    const count = await mongoose.model('Donation').countDocuments();
    this.donationId = `DON${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);