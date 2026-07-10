const Donor = require('../models/Donor');
const Patient = require('../models/Patient');
const Hospital = require('../models/Hospital');
const BloodStock = require('../models/BloodStock');
const Donation = require('../models/Donation');
const BloodIssuance = require('../models/BloodIssuance');
const asyncHandler = require('express-async-handler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const totalDonors = await Donor.countDocuments();
  const totalBloodUnits = await BloodStock.aggregate([
    { $group: { _id: null, total: { $sum: '$unitsAvailable' } } }
  ]);
  const totalPatients = await Patient.countDocuments();
  const totalHospitals = await Hospital.countDocuments();

  const recentDonations = await Donation.find({ status: 'Completed' })
    .populate('donor', 'name bloodGroup')
    .sort('-donationDate')
    .limit(5);

  const urgentRequirements = await BloodStock.find({});
  const urgent = urgentRequirements.map(item => ({
    bloodGroup: item.bloodGroup,
    unitsAvailable: item.unitsAvailable,
    urgency: item.unitsAvailable <= item.criticalThreshold ? 'Critical' :
             item.unitsAvailable <= item.lowThreshold ? 'Low' : 'Moderate'
  })).filter(item => item.urgency !== 'Safe').slice(0, 5);

  res.json({
    stats: {
      totalDonors,
      totalBloodUnits: totalBloodUnits[0]?.total || 0,
      totalPatients,
      totalHospitals,
    },
    recentDonations,
    urgentRequirements: urgent,
  });
});

const getBloodGroupDistribution = asyncHandler(async (req, res) => {
  const stock = await BloodStock.find({});
  const distribution = stock.map(item => ({
    bloodGroup: item.bloodGroup,
    units: item.unitsAvailable,
  }));
  res.json(distribution);
});

const getDonationTrends = asyncHandler(async (req, res) => {
  const donations = await Donation.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$donationDate' },
          month: { $month: '$donationDate' }
        },
        totalUnits: { $sum: '$units' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 12 }
  ]);
  res.json(donations);
});

const getBloodUtilization = asyncHandler(async (req, res) => {
  const utilization = await BloodIssuance.aggregate([
    {
      $group: {
        _id: '$bloodGroup',
        totalIssued: { $sum: '$unitsIssued' }
      }
    }
  ]);
  res.json(utilization);
});

module.exports = {
  getDashboardStats,
  getBloodGroupDistribution,
  getDonationTrends,
  getBloodUtilization,
};