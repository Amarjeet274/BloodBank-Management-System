const Donor = require('../models/Donor');
const Notification = require('../models/Notification');
const asyncHandler = require('express-async-handler');
const { validateDonor } = require('../utils/validation');

const getDonors = asyncHandler(async (req, res) => {
  const donors = await Donor.find({}).sort('-createdAt');
  res.json(donors);
});

const getDonorById = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (donor) {
    res.json(donor);
  } else {
    res.status(404);
    throw new Error('Donor not found');
  }
});

const createDonor = asyncHandler(async (req, res) => {
  const { error } = validateDonor(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const donorExists = await Donor.findOne({ email: req.body.email });
  if (donorExists) {
    res.status(400);
    throw new Error('Donor with this email already exists');
  }

  const donor = await Donor.create(req.body);

  // Create notification
  await Notification.create({
    title: 'New Donor Registered',
    message: `Donor ${donor.name} (${donor.bloodGroup}) registered successfully.`,
    type: 'new_donor',
    metadata: {
      bloodGroup: donor.bloodGroup,
      itemId: donor._id,
    },
  });

  res.status(201).json(donor);
});

const updateDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (donor) {
    donor.name = req.body.name || donor.name;
    donor.email = req.body.email || donor.email;
    donor.phone = req.body.phone || donor.phone;
    donor.bloodGroup = req.body.bloodGroup || donor.bloodGroup;
    donor.dateOfBirth = req.body.dateOfBirth || donor.dateOfBirth;
    donor.gender = req.body.gender || donor.gender;
    donor.address = req.body.address || donor.address;
    donor.medicalHistory = req.body.medicalHistory || donor.medicalHistory;

    const updatedDonor = await donor.save();
    res.json(updatedDonor);
  } else {
    res.status(404);
    throw new Error('Donor not found');
  }
});

const deleteDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (donor) {
    await donor.deleteOne();
    res.json({ message: 'Donor removed' });
  } else {
    res.status(404);
    throw new Error('Donor not found');
  }
});

module.exports = {
  getDonors,
  getDonorById,
  createDonor,
  updateDonor,
  deleteDonor,
};