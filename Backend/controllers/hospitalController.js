const Hospital = require('../models/Hospital');
const asyncHandler = require('express-async-handler');
const { validateHospital } = require('../utils/validation');

const getHospitals = asyncHandler(async (req, res) => {
  const hospitals = await Hospital.find({}).sort('-createdAt');
  res.json(hospitals);
});

const getHospitalById = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.params.id);
  if (hospital) {
    res.json(hospital);
  } else {
    res.status(404);
    throw new Error('Hospital not found');
  }
});

const createHospital = asyncHandler(async (req, res) => {
  const { error } = validateHospital(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const hospital = await Hospital.create(req.body);
  res.status(201).json(hospital);
});

const updateHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.params.id);
  if (hospital) {
    hospital.name = req.body.name || hospital.name;
    hospital.address = req.body.address || hospital.address;
    hospital.city = req.body.city || hospital.city;
    hospital.contactNumber = req.body.contactNumber || hospital.contactNumber;
    hospital.email = req.body.email || hospital.email;
    hospital.emergencyContact = req.body.emergencyContact || hospital.emergencyContact;
    hospital.isActive = req.body.isActive !== undefined ? req.body.isActive : hospital.isActive;

    const updatedHospital = await hospital.save();
    res.json(updatedHospital);
  } else {
    res.status(404);
    throw new Error('Hospital not found');
  }
});

const deleteHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.params.id);
  if (hospital) {
    await hospital.deleteOne();
    res.json({ message: 'Hospital removed' });
  } else {
    res.status(404);
    throw new Error('Hospital not found');
  }
});

module.exports = {
  getHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
};