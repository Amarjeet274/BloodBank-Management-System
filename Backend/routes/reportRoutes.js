const express = require('express');
const {
  getDashboardStats,
  getBloodGroupDistribution,
  getDonationTrends,
  getBloodUtilization,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/dashboard-stats', getDashboardStats);
router.get('/blood-distribution', getBloodGroupDistribution);
router.get('/donation-trends', getDonationTrends);
router.get('/utilization', protect, getBloodUtilization);

module.exports = router;