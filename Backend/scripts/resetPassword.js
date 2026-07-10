require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const [,, emailOrId, newPassword] = process.argv;
if (!emailOrId || !newPassword) {
  console.error('Usage: node scripts/resetPassword.js <email|id> <newPassword>');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    let user = null;
    if (emailOrId.includes('@')) {
      user = await User.findOne({ email: emailOrId });
    } else {
      user = await User.findById(emailOrId);
    }
    if (!user) {
      console.error('User not found');
      process.exit(1);
    }
    user.password = newPassword;
    await user.save();
    console.log(`Password updated for ${user.email}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
