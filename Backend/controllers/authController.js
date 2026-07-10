const User = require('../models/User');
const Donor = require('../models/Donor');
const Patient = require('../models/Patient');
const Hospital = require('../models/Hospital');
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// Register with role-specific profile creation
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, ...roleData } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  let profileId = null;
  if (role === 'donor') {
    const donor = await Donor.create({
      name,
      email,
      phone,
      bloodGroup: roleData.bloodGroup,
      dateOfBirth: roleData.dateOfBirth,
      gender: roleData.gender,
    });
    profileId = donor._id;
  } else if (role === 'patient') {
    const patient = await Patient.create({
      name,
      email: roleData.email || email,
      age: roleData.age,
      bloodGroup: roleData.bloodGroup,
      contactNumber: roleData.contactNumber,
      medicalCondition: roleData.medicalCondition,
    });
    profileId = patient._id;
  } else if (role === 'hospital_staff') {
    // staff must be linked to a hospital
    const hospital = await Hospital.findOne({ hospitalId: roleData.hospitalId });
    if (!hospital) {
      res.status(400);
      throw new Error('Invalid hospital ID');
    }
    profileId = hospital._id;
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    donorProfile: role === 'donor' ? profileId : null,
    patientProfile: role === 'patient' ? profileId : null,
    hospitalStaffProfile: role === 'hospital_staff' ? profileId : null,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      redirectUrl: getRedirectUrl(role),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      redirectUrl: getRedirectUrl(user.role),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

const getRedirectUrl = (role) => {
  switch(role) {
    case 'admin':
    case 'staff':
    case 'hospital_staff':
    case 'donor':
    case 'patient':
      return '/';
    default:
      return '/';
  }
};

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;

    // Allow email change if new email is not already taken
    if (req.body.email && req.body.email !== user.email) {
      const emailTaken = await User.findOne({ email: req.body.email });
      if (emailTaken) {
        res.status(400);
        throw new Error('Email already in use');
      }
      user.email = req.body.email;
    }

    // Handle password change: require currentPassword to verify
    if (req.body.password) {
      if (!req.body.currentPassword) {
        res.status(400);
        throw new Error('Current password is required to set a new password');
      }
      const isMatch = await user.matchPassword(req.body.currentPassword);
      if (!isMatch) {
        res.status(401);
        throw new Error('Current password is incorrect');
      }
      // Assign plain password and let the User model pre-save hook hash it
      user.password = req.body.password;
    }
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// Admin: reset any user's password
const resetUserPassword = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;
  if (!password) {
    res.status(400);
    throw new Error('Password is required');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Assign plain password and let the User model pre-save hook hash it
  user.password = password;
  await user.save();

  res.json({ message: 'Password updated successfully' });
});

module.exports = { registerUser, loginUser, getMe, updateProfile, resetUserPassword };
