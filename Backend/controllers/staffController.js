const User = require('../models/User');
const asyncHandler = require('express-async-handler');

const getStaff = asyncHandler(async (req, res) => {
  const staff = await User.find({}).select('-password').sort('-createdAt');
  res.json(staff);
});

const getStaffById = asyncHandler(async (req, res) => {
  const staff = await User.findById(req.params.id).select('-password');
  if (staff) {
    res.json(staff);
  } else {
    res.status(404);
    throw new Error('Staff not found');
  }
});

const createStaff = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  
  const staffExists = await User.findOne({ email });
  if (staffExists) {
    res.status(400);
    throw new Error('Staff with this email already exists');
  }

  const staff = await User.create({
    name,
    email,
    password,
    role: role || 'staff',
    phone,
  });

  const createdStaff = await User.findById(staff._id).select('-password');
  res.status(201).json(createdStaff);
});

const updateStaff = asyncHandler(async (req, res) => {
  const staff = await User.findById(req.params.id);
  if (staff) {
    staff.name = req.body.name || staff.name;
    staff.email = req.body.email || staff.email;
    staff.phone = req.body.phone || staff.phone;
    staff.role = req.body.role || staff.role;
    staff.isActive = req.body.isActive !== undefined ? req.body.isActive : staff.isActive;

    if (req.body.password) {
      staff.password = req.body.password;
    }

    const updatedStaff = await staff.save();
    const staffWithoutPassword = await User.findById(updatedStaff._id).select('-password');
    res.json(staffWithoutPassword);
  } else {
    res.status(404);
    throw new Error('Staff not found');
  }
});

const deleteStaff = asyncHandler(async (req, res) => {
  const staff = await User.findById(req.params.id);
  if (staff) {
    await staff.deleteOne();
    res.json({ message: 'Staff removed' });
  } else {
    res.status(404);
    throw new Error('Staff not found');
  }
});

module.exports = {
  getStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
};
