const Donation = require('../models/Donation');
const Donor = require('../models/Donor');
const BloodStock = require('../models/BloodStock');
const Notification = require('../models/Notification');
const asyncHandler = require('express-async-handler');
const { validateDonation } = require('../utils/validation');

const getDonations = asyncHandler(async (req, res) => {
  const donations = await Donation.find({})
    .populate('donor', 'name email bloodGroup')
    .populate('collectedBy', 'name')
    .sort('-donationDate');
  res.json(donations);
});

const getRecentDonations = asyncHandler(async (req, res) => {
  const donations = await Donation.find({ status: 'Completed' })
    .populate('donor', 'name bloodGroup')
    .sort('-donationDate')
    .limit(5);
  res.json(donations);
});

const createDonation = asyncHandler(async (req, res) => {
  const { error } = validateDonation(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const donor = await Donor.findOne({ donorId: req.body.donorId });
  if (!donor) {
    res.status(404);
    throw new Error('Donor not found');
  }

  const donation = await Donation.create({
    donor: donor._id,
    bloodGroup: donor.bloodGroup,
    units: req.body.units,
    collectedBy: req.user._id,
    notes: req.body.notes,
    status: 'Completed',
  });

  // Update blood stock
  let stock = await BloodStock.findOne({ bloodGroup: donor.bloodGroup });
  if (stock) {
    stock.unitsAvailable += req.body.units;
    stock.lastUpdated = Date.now();
    await stock.save();
  } else {
    await BloodStock.create({ bloodGroup: donor.bloodGroup, unitsAvailable: req.body.units });
  }

  // Update donor
  donor.lastDonationDate = Date.now();
  donor.totalDonations += 1;
  await donor.save();

  // Create notification
  await Notification.create({
    title: 'New Blood Donation',
    message: `Donor ${donor.name} donated ${req.body.units} units of ${donor.bloodGroup} blood.`,
    type: 'new_donation',
    metadata: {
      bloodGroup: donor.bloodGroup,
      units: req.body.units,
      itemId: donation._id,
    },
  });

  const populatedDonation = await Donation.findById(donation._id)
    .populate('donor', 'name email bloodGroup');

  res.status(201).json(populatedDonation);
});

const deleteDonation = asyncHandler(async (req, res) => {
  const donation = await Donation.findById(req.params.id);
  if (donation) {
    // Decrease blood stock
    const stock = await BloodStock.findOne({ bloodGroup: donation.bloodGroup });
    if (stock && donation.status === 'Completed') {
      stock.unitsAvailable = Math.max(0, stock.unitsAvailable - donation.units);
      await stock.save();
    }
    await donation.deleteOne();
    res.json({ message: 'Donation removed' });
  } else {
    res.status(404);
    throw new Error('Donation not found');
  }
});

module.exports = {
  getDonations,
  getRecentDonations,
  createDonation,
  deleteDonation,
};