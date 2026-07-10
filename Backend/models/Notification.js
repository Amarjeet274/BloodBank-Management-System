const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['critical_stock', 'low_stock', 'new_donation', 'new_donor', 'new_issuance'],
  },
  read: {
    type: Boolean,
    default: false,
  },
  metadata: {
    bloodGroup: String,
    units: Number,
    itemId: mongoose.Schema.Types.ObjectId,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Notification', notificationSchema);
