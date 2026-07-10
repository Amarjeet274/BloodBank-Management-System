const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  hospitalId: {
    type: String,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  emergencyContact: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

hospitalSchema.pre('save', async function(next) {
  if (!this.hospitalId) {
    const count = await mongoose.model('Hospital').countDocuments();
    this.hospitalId = `HOS${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Hospital', hospitalSchema);