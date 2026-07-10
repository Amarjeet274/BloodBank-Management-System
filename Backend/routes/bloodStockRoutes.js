const express = require('express');
const {
  getBloodStock,
  updateStock,
  getUrgentRequirements,
  getStockSummary,
} = require('../controllers/bloodStockController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getBloodStock);
router.put('/update', protect, updateStock);
router.get('/urgent', getUrgentRequirements);
router.get('/summary', protect, getStockSummary);

module.exports = router;