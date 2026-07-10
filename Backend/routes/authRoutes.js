const express = require('express');
const { registerUser, loginUser, getMe, updateProfile, resetUserPassword } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();

router.put('/profile', protect, updateProfile);
// Admin-only password reset for any user
router.put('/admin/reset-password/:id', protect, adminOnly, resetUserPassword);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;