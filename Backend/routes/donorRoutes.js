const express = require('express');
const {
  getDonors,
  getDonorById,
  createDonor,
  updateDonor,
  deleteDonor,
} = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').get(protect, getDonors).post(protect, createDonor);
router.route('/:id').get(protect, getDonorById).put(protect, updateDonor).delete(protect, deleteDonor);

module.exports = router;