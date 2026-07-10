const Patient = require('../models/Patient');
const asyncHandler = require('express-async-handler');
const { validatePatient } = require('../utils/validation');

const getPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.find({}).sort('-createdAt');
  res.json(patients);
});

const getPatientById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (patient) {
    res.json(patient);
  } else {
    res.status(404);
    throw new Error('Patient not found');
  }
});

const createPatient = asyncHandler(async (req, res) => {
  const { error } = validatePatient(req.body);
  if (error) {
    res.status(400);
    throw new Error(error.details[0].message);
  }

  const patient = await Patient.create(req.body);
  res.status(201).json(patient);
});

const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (patient) {
    patient.name = req.body.name || patient.name;
    patient.age = req.body.age || patient.age;
    patient.bloodGroup = req.body.bloodGroup || patient.bloodGroup;
    patient.contactNumber = req.body.contactNumber || patient.contactNumber;
    patient.email = req.body.email || patient.email;
    patient.address = req.body.address || patient.address;
    patient.medicalCondition = req.body.medicalCondition || patient.medicalCondition;
    patient.status = req.body.status || patient.status;

    const updatedPatient = await patient.save();
    res.json(updatedPatient);
  } else {
    res.status(404);
    throw new Error('Patient not found');
  }
});

const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (patient) {
    await patient.deleteOne();
    res.json({ message: 'Patient removed' });
  } else {
    res.status(404);
    throw new Error('Patient not found');
  }
});

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
};