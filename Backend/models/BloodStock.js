const mongoose = require('mongoose');

const bloodStockSchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    required: true,
    unique: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
  },
  unitsAvailable: {
    type: Number,
    default: 0,
    min: 0,
  },
  criticalThreshold: {
    type: Number,
    default: 5,
  },
  lowThreshold: {
    type: Number,
    default: 10,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Initialize blood groups if not exists
bloodStockSchema.statics.initializeStock = async function() {
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  for (const group of bloodGroups) {
    const exists = await this.findOne({ bloodGroup: group });
    if (!exists) {
      await this.create({ bloodGroup: group, unitsAvailable: 0 });
    }
  }
};

module.exports = mongoose.model('BloodStock', bloodStockSchema);