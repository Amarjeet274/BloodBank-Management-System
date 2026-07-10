const express = require('express');
const { getIssuances, createIssuance } = require('../controllers/issuanceController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', protect, getIssuances);
router.post('/', protect, createIssuance);

module.exports = router;