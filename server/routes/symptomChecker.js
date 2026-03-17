const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getStructuredAIResponse } = require('../utils/openaiConfig');
const { detectEmergency } = require('../utils/emergencyDetector');

// @route   POST /api/symptom-checker
// @desc    Analyze symptoms and provide possible conditions
// @access  Public
router.post('/',
  [
    body('symptoms').notEmpty().withMessage('Symptoms are required').trim(),
    body('age').optional().isInt({ min: 0, max: 120 }).withMessage('Invalid age'),
    body('gender').optional().isIn(['male', 'female', 'other', '']).withMessage('Invalid gender')
  ],
  async (req, res, next) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }

      const { symptoms, age, gender } = req.body;
      
      console.log('Received symptoms:', symptoms);
      console.log('Age:', age, 'Gender:', gender);
      
      // Check for emergency symptoms
      const emergencyDetected = detectEmergency(symptoms);
      
      // Build context-aware prompt
      let contextPrompt = `Patient symptoms: "${symptoms}"`;
      if (age) contextPrompt += `\nAge: ${age}`;
      if (gender) contextPrompt += `\nGender: ${gender}`;
      
      if (emergencyDetected) {
        contextPrompt += `\n\n⚠️ EMERGENCY WARNING: These symptoms suggest a medical emergency.`;
      }
      
      const prompt = `${contextPrompt}
      
      Please provide a structured analysis with:
      1. Three relevant follow-up questions
      2. Top 3 possible conditions that match these symptoms
      3. Severity level (Mild/Moderate/Urgent)
      4. Whether medical attention is needed immediately
      5. First aid suggestions (if applicable)
      
      Format your response as a clear text with sections.`;

      const analysis = await getStructuredAIResponse(prompt, 'symptomChecker');
      
      // If emergency detected, add warning
      let response = { analysis };
      if (emergencyDetected) {
        response.emergency = emergencyDetected;
      }
      
      res.json(response);
      
    } catch (error) {
      console.error('Symptom checker error:', error);
      next(error);
    }
});

module.exports = router;