const express = require('express');
const {
  getStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
} = require('../controllers/staffController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').get(protect, adminOnly, getStaff).post(protect, adminOnly, createStaff);
router.route('/:id').get(protect, adminOnly, getStaffById).put(protect, adminOnly, updateStaff).delete(protect, adminOnly, deleteStaff);

module.exports = router;