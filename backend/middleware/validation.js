const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.details[0].message 
      });
    }
    next();
  };
};

// Validation schemas
const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    full_name: Joi.string().min(2).max(255).required(),
    contact_number: Joi.string().min(10).max(20).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  familyMember: Joi.object({
    full_name: Joi.string().min(2).max(255).required(),
    age: Joi.number().integer().min(1).max(150).required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    weight: Joi.number().positive().optional()
  }),

  testRange: Joi.object({
    test_name: Joi.string().min(2).max(100).required(),
    min_value: Joi.number().required(),
    max_value: Joi.number().required(),
    unit: Joi.string().min(1).max(20).required()
  }),

  bloodPressure: Joi.object({
    patient_id: Joi.string().required(),
    systolic: Joi.number().integer().min(50).max(300).required(),
    diastolic: Joi.number().integer().min(30).max(200).required(),
    pulse: Joi.number().integer().min(30).max(250).required(),
    monitoring_date: Joi.date().required(),
    family_member_id: Joi.string().uuid().optional(),
    admin_notes: Joi.string().max(500).optional()
  }),

  bloodSugar: Joi.object({
    patient_id: Joi.string().required(),
    blood_sugar_level: Joi.number().min(10).max(1000).required(),
    monitoring_date: Joi.date().required(),
    family_member_id: Joi.string().uuid().optional(),
    admin_notes: Joi.string().max(500).optional()
  }),

  temperature: Joi.object({
    patient_id: Joi.string().required(),
    temperature: Joi.number().min(90).max(115).required(),
    monitoring_date: Joi.date().required(),
    family_member_id: Joi.string().uuid().optional(),
    admin_notes: Joi.string().max(500).optional()
  })
};

module.exports = { validateRequest, schemas };