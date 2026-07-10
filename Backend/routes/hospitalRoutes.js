const express = require('express');
const {
  getHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
} = require('../controllers/hospitalController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').get(protect, getHospitals).post(protect, createHospital);
router.route('/:id').get(protect, getHospitalById).put(protect, updateHospital).delete(protect, deleteHospital);

module.exports = router;