const { body, validationResult } = require('express-validator');

// Validation rules for different endpoints
const validateChat = [
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .trim()
    .escape()
    .isLength({ max: 1000 })
    .withMessage('Message too long')
];

const validateSymptoms = [
  body('symptoms')
    .notEmpty()
    .withMessage('Symptoms are required')
    .trim()
    .escape()
    .isLength({ max: 2000 })
    .withMessage('Symptoms description too long'),
  body('age')
    .optional()
    .isInt({ min: 0, max: 120 })
    .withMessage('Invalid age'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Invalid gender')
];

const validateMedicine = [
  param('name')
    .notEmpty()
    .withMessage('Medicine name is required')
    .trim()
    .escape()
    .isLength({ max: 100 })
    .withMessage('Medicine name too long')
];

// Validation result checker
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: errors.array() 
    });
  }
  next();
};

module.exports = {
  validateChat,
  validateSymptoms,
  validateMedicine,
  checkValidation
};