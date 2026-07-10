const Notification = require('../models/Notification');
const BloodStock = require('../models/BloodStock');
const asyncHandler = require('express-async-handler');

// Helper to check stock levels and auto-create notifications
const checkStockLevelsAndNotify = async () => {
  await BloodStock.initializeStock();
  const stock = await BloodStock.find({});
  for (const item of stock) {
    if (item.unitsAvailable <= item.criticalThreshold) {
      // Critical stock alert
      // Check if we already have an UNREAD critical notification for this blood group
      const existing = await Notification.findOne({
        type: 'critical_stock',
        'metadata.bloodGroup': item.bloodGroup,
        read: false,
      });
      if (!existing) {
        await Notification.create({
          title: 'Critical Stock Alert',
          message: `Blood group ${item.bloodGroup} has reached a critical level of ${item.unitsAvailable} units!`,
          type: 'critical_stock',
          metadata: {
            bloodGroup: item.bloodGroup,
            units: item.unitsAvailable,
          },
        });
      }
    } else if (item.unitsAvailable <= item.lowThreshold) {
      // Low stock alert
      const existing = await Notification.findOne({
        type: 'low_stock',
        'metadata.bloodGroup': item.bloodGroup,
        read: false,
      });
      if (!existing) {
        await Notification.create({
          title: 'Low Stock Alert',
          message: `Blood group ${item.bloodGroup} is low at ${item.unitsAvailable} units.`,
          type: 'low_stock',
          metadata: {
            bloodGroup: item.bloodGroup,
            units: item.unitsAvailable,
          },
        });
      }
    }
  }
};

const getNotifications = asyncHandler(async (req, res) => {
  // Dynamically check stock levels before retrieving notifications
  await checkStockLevelsAndNotify();

  const notifications = await Notification.find({})
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(notifications);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (notification) {
    notification.read = true;
    await notification.save();
    res.json(notification);
  } else {
    res.status(404);
    throw new Error('Notification not found');
  }
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ read: false }, { read: true });
  res.json({ message: 'All notifications marked as read' });
});

const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (notification) {
    await notification.deleteOne();
    res.json({ message: 'Notification removed' });
  } else {
    res.status(404);
    throw new Error('Notification not found');
  }
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
