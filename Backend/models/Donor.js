const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  donorId: {
    type: String,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
  },
  dateOfBirth: {
    type: Date,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
  },
  lastDonationDate: {
    type: Date,
  },
  totalDonations: {
    type: Number,
    default: 0,
  },
  isEligible: {
    type: Boolean,
    default: true,
  },
  medicalHistory: {
    type: String,
  },
}, {
  timestamps: true,
});

// Generate donor ID before saving
donorSchema.pre('save', async function(next) {
  if (!this.donorId) {
    const count = await mongoose.model('Donor').countDocuments();
    this.donorId = `DON${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Donor', donorSchema);