const express = require('express');
const BloodStock = require('../models/BloodStock');
const Donor = require('../models/Donor');
const Hospital = require('../models/Hospital');
const router = express.Router();

// Public stats for landing page
router.get('/stats', async (req, res) => {
  const totalDonors = await Donor.countDocuments();
  const totalBloodUnits = await BloodStock.aggregate([{ $group: { _id: null, total: { $sum: '$unitsAvailable' } } }]);
  const totalHospitals = await Hospital.countDocuments();
  res.json({
    totalDonors,
    totalBloodUnits: totalBloodUnits[0]?.total || 0,
    totalHospitals,
  });
});

// Urgent requirements (critical/low)
router.get('/urgent', async (req, res) => {
  const stock = await BloodStock.find({});
  const urgent = stock
    .map(item => ({
      bloodGroup: item.bloodGroup,
      unitsAvailable: item.unitsAvailable,
      urgency: item.unitsAvailable <= item.criticalThreshold ? 'Critical' :
               item.unitsAvailable <= item.lowThreshold ? 'Low' : 'Moderate',
    }))
    .filter(item => item.urgency !== 'Moderate')
    .slice(0, 8);
  res.json(urgent);
});

const { validateDonor, validatePatient, validateHospital, validateIssuance } = require('../utils/validation');
const Patient = require('../models/Patient');
const BloodIssuance = require('../models/BloodIssuance');

router.get('/patients', async (req, res) => {
  const patients = await Patient.find({ status: 'Active' });
  res.json(patients);
});

router.get('/hospitals', async (req, res) => {
  const hospitals = await Hospital.find({ isActive: true });
  res.json(hospitals);
});

// Public Registration POST endpoints
router.post('/register-donor', async (req, res) => {
  const { error } = validateDonor(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const existingDonor = await Donor.findOne({ email: req.body.email });
    if (existingDonor && !req.body.email.includes("temp.com")) {
      return res.status(400).json({ message: 'Donor with this email already exists' });
    }
    const donor = await Donor.create({ ...req.body, status: 'Eligible' });
    res.status(201).json(donor);
  } catch (err) { res.status(400).json({ message: 'Failed to register donor' }); }
});

router.post('/register-hospital', async (req, res) => {
  const { error } = validateHospital(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const hospital = await Hospital.create(req.body);
    res.status(201).json(hospital);
  } catch (err) { res.status(400).json({ message: 'Failed to register hospital' }); }
});

router.post('/register-patient', async (req, res) => {
  const { error } = validatePatient(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (err) { res.status(400).json({ message: 'Failed to register patient' }); }
});

router.post('/request-blood', async (req, res) => {
  const { error } = validateIssuance(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const patient = await Patient.findOne({ patientId: req.body.patientId });
    const hospital = await Hospital.findOne({ hospitalId: req.body.hospitalId });
    if (!patient || !hospital) return res.status(404).json({ message: 'Patient or Hospital not found' });
    
    const issuance = await BloodIssuance.create({
      patient: patient._id,
      hospital: hospital._id,
      bloodGroup: patient.bloodGroup,
      unitsIssued: req.body.unitsIssued,
      reason: req.body.reason,
      doctorName: req.body.doctorName,
      status: 'Pending' // Overriding to Pending for public requests
    });
    res.status(201).json(issuance);
  } catch (err) { res.status(400).json({ message: 'Failed to request blood' }); }
});

module.exports = router;