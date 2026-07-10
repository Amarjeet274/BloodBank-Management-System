const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const adminEmail = (process.env.ADMIN_EMAIL).toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const adminName = process.env.ADMIN_NAME || 'System Administrator';
const adminPhone = process.env.ADMIN_PHONE || '1234567890';

const seedAdmin = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required in .env');
    }

    if (!adminPassword) {
      throw new Error('ADMIN_PASSWORD is required in .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      existingAdmin.name = adminName;
      existingAdmin.password = adminPassword;
      existingAdmin.role = 'admin';
      existingAdmin.phone = adminPhone;
      existingAdmin.isActive = true;
      await existingAdmin.save();

      console.log(`Admin user updated: ${adminEmail}`);
    } else {
      // Pass plain text password; the User model's pre-save hook will hash it.
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        phone: adminPhone,
        isActive: true,
      });

      console.log(`Admin user created: ${adminEmail}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAdmin();
