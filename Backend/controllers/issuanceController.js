const BloodIssuance = require('../models/BloodIssuance');
const Patient = require('../models/Patient');
const Hospital = require('../models/Hospital');
const BloodStock = require('../models/BloodStock');
const Notification = require('../models/Notification');
const asyncHandler = require('express-async-handler');
const { validateIssuance } = require('../utils/validation');

const getIssuances = asyncHandler(async (req, res) => {
  const issuances = await BloodIssuance.find({})
    .populate('patient', 'name bloodGroup')
    .populate('hospital', 'name')
    .populate('issuedBy', 'name')
    .sort('-issueDate');
  res.json(issuances);
});

const createIssuance = asyncHandler(async (req, res) => {
  const { error } = validateIssuance(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const patient = await Patient.findOne({ patientId: req.body.patientId });
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }

  const hospital = await Hospital.findOne({ hospitalId: req.body.hospitalId });
  if (!hospital) {
    res.status(404);
    throw new Error('Hospital not found');
  }

  // Check stock availability
  const stock = await BloodStock.findOne({ bloodGroup: patient.bloodGroup });
  if (!stock || stock.unitsAvailable < req.body.unitsIssued) {
    res.status(400);
    throw new Error(`Insufficient stock for blood group ${patient.bloodGroup}`);
  }

  const issuance = await BloodIssuance.create({
    patient: patient._id,
    hospital: hospital._id,
    bloodGroup: patient.bloodGroup,
    unitsIssued: req.body.unitsIssued,
    issuedBy: req.user._id,
    reason: req.body.reason,
    doctorName: req.body.doctorName,
  });

  // Update stock
  stock.unitsAvailable -= req.body.unitsIssued;
  stock.lastUpdated = Date.now();
  await stock.save();

  // Update patient required units if needed
  if (patient.requiredUnits) {
    patient.requiredUnits -= req.body.unitsIssued;
    await patient.save();
  }

  // Create notification
  await Notification.create({
    title: 'Blood Issued',
    message: `Issued ${req.body.unitsIssued} units of ${patient.bloodGroup} to ${hospital.name} for patient ${patient.name}.`,
    type: 'new_issuance',
    metadata: {
      bloodGroup: patient.bloodGroup,
      units: req.body.unitsIssued,
      itemId: issuance._id,
    },
  });

  const populatedIssuance = await BloodIssuance.findById(issuance._id)
    .populate('patient', 'name bloodGroup')
    .populate('hospital', 'name');

  res.status(201).json(populatedIssuance);
});

module.exports = {
  getIssuances,
  createIssuance,
};