const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getAIResponse, hasOpenAIKey } = require('../utils/openaiConfig');
const { detectEmergency } = require('../utils/emergencyDetector');

// @route   POST /api/chat
// @desc    Send message to AI chat
// @access  Public
router.post('/',
  [
    body('message').notEmpty().withMessage('Message is required').trim()
  ],
  async (req, res, next) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }

      const { message, sessionId } = req.body;
      
      console.log('Chat request received:', message.substring(0, 50) + '...');
      
      // Check for emergency keywords
      const emergencyDetected = detectEmergency(message);
      
      // Prepare system message with emergency context
      let systemMessage = `You are an AI medical assistant. Provide helpful, accurate health information in simple language. 
      Always include appropriate disclaimers. Format responses in clear sections with emojis for better readability.`;
      
      if (emergencyDetected) {
        systemMessage = `EMERGENCY CONTEXT DETECTED: ${emergencyDetected.reason}. 
        ${systemMessage} Start your response with a clear emergency warning.`;
      }

      const response = await getAIResponse(message, 'default', 600);
      
      res.json({ 
        response,
        emergency: emergencyDetected,
        timestamp: new Date(),
        mode: hasOpenAIKey ? 'real' : 'demo'
      });
      
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ 
        error: 'Failed to process your request',
        details: error.message 
      });
    }
});

module.exports = router;