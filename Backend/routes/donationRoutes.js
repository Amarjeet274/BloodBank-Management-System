const express = require('express');
const {
  getDonations,
  getRecentDonations,
  createDonation,
  deleteDonation,
} = require('../controllers/donationController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// IMPORTANT: /recent must be defined BEFORE /:id to avoid Mongoose CastError
router.get('/recent', getRecentDonations);
router.get('/', protect, getDonations);
router.post('/', protect, createDonation);
router.delete('/:id', protect, deleteDonation);

module.exports = router;