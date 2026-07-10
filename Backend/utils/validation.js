const Joi = require('joi');

const validateDonor = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-').required(),
    // dateOfBirth is optional — frontend does not enforce it
    dateOfBirth: Joi.date().optional().allow(null, ''),
    gender: Joi.string().valid('Male', 'Female', 'Other').required(),
    // Joi.string() rejects '' by default — must explicitly allow empty strings
    address: Joi.object({
      street: Joi.string().allow('').optional(),
      city: Joi.string().allow('').optional(),
      state: Joi.string().allow('').optional(),
      zipCode: Joi.string().allow('').optional(),
    }).optional(),
    medicalHistory: Joi.string().allow('').optional(),
  }).options({ allowUnknown: true }); // safely ignore extra fields like _id, donorId, createdAt
  return schema.validate(data);
};

const validatePatient = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    age: Joi.number().min(0).max(150).required(),
    bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-').required(),
    contactNumber: Joi.string().required(),
    email: Joi.string().email().allow('').optional(),
    address: Joi.string().allow('').optional(),
    medicalCondition: Joi.string().allow('').optional(),
    requiredUnits: Joi.number().optional().allow(null, ''),
    status: Joi.string().valid('Active', 'Discharged', 'Deceased').optional()
  }).options({ allowUnknown: true });
  return schema.validate(data);
};

const validateHospital = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    address: Joi.string().required(),
    city: Joi.string().required(),
    contactNumber: Joi.string().required(),
    email: Joi.string().email().required(),
    emergencyContact: Joi.string().allow('').optional(),
    isActive: Joi.boolean().optional()
  }).options({ allowUnknown: true });
  return schema.validate(data);
};

const validateDonation = (data) => {
  const schema = Joi.object({
    donorId: Joi.string().required(),
    units: Joi.number().min(1).max(10).required(),
    notes: Joi.string(),
  });
  return schema.validate(data);
};

const validateIssuance = (data) => {
  const schema = Joi.object({
    patientId: Joi.string().required(),
    hospitalId: Joi.string().required(),
    unitsIssued: Joi.number().min(1).required(),
    reason: Joi.string().required(),
    doctorName: Joi.string().allow('').optional()
  }).options({ allowUnknown: true });
  return schema.validate(data);
};

module.exports = {
  validateDonor,
  validatePatient,
  validateHospital,
  validateDonation,
  validateIssuance,
};