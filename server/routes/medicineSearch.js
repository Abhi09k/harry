const express = require('express');
const router = express.Router();
const { getStructuredAIResponse } = require('../utils/openaiConfig');
const Medicine = require('../models/Medicine');
const { body, param, query, validationResult } = require('express-validator');

// @route   GET /api/medicine/:name
// @desc    Get medicine information
// @access  Public
router.get('/:name',
  [
    param('name').notEmpty().trim().escape()
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const medicineName = req.params.name;
      
      // Check database first if MongoDB is configured
      if (process.env.MONGODB_URI) {
        const cachedMedicine = await Medicine.findOne({ 
          name: { $regex: new RegExp(`^${medicineName}$`, 'i') }
        });
        
        if (cachedMedicine) {
          console.log('📦 Returning cached medicine info from database');
          return res.json({
            medicine: cachedMedicine.name,
            info: cachedMedicine.info,
            source: 'database',
            lastUpdated: cachedMedicine.updatedAt
          });
        }
      }

      // If not in database, get from AI
      const prompt = `Provide comprehensive information about the medication "${medicineName}":

Please include:
💊 USES: What conditions this medicine treats and how it works
📋 DOSAGE: General dosage guidelines (always emphasize following doctor's prescription)
⚠️ SIDE EFFECTS: Common and serious side effects
🔔 WARNINGS: Important precautions and contraindications
🔄 INTERACTIONS: Known drug interactions with other medications, food, or alcohol

Format with clear emojis and sections. Make it easy to read and understand.
Include a disclaimer that this is general information and not medical advice.`;

      const info = await getStructuredAIResponse(prompt, 'medicineInfo');

      // Save to database for future use
      if (process.env.MONGODB_URI) {
        try {
          await Medicine.create({
            name: medicineName,
            info: info,
            searchCount: 1
          });
        } catch (dbError) {
          console.error('Failed to save medicine to database:', dbError);
        }
      }

      res.json({ 
        medicine: medicineName,
        info,
        source: 'ai',
        timestamp: new Date()
      });

    } catch (error) {
      next(error);
    }
});

// @route   GET /api/medicine/search/:query
// @desc    Search for medicines
// @access  Public
router.get('/search/:query',
  [
    param('query').notEmpty().trim().escape()
  ],
  async (req, res, next) => {
    try {
      const { query } = req.params;
      
      if (!process.env.MONGODB_URI) {
        return res.json({ 
          suggestions: [],
          message: 'Database not configured for search'
        });
      }
      
      // Search in database
      const medicines = await Medicine.find({
        name: { $regex: query, $options: 'i' }
      }).limit(10).select('name searchCount');
      
      res.json({ 
        suggestions: medicines,
        count: medicines.length
      });
      
    } catch (error) {
      next(error);
    }
});

// @route   POST /api/medicine/feedback/:name
// @desc    Submit feedback about medicine information
// @access  Public
router.post('/feedback/:name',
  [
    param('name').notEmpty(),
    body('helpful').isBoolean(),
    body('comments').optional().trim()
  ],
  async (req, res, next) => {
    try {
      const { name } = req.params;
      const { helpful, comments } = req.body;
      
      // Update medicine in database
      if (process.env.MONGODB_URI) {
        await Medicine.findOneAndUpdate(
          { name: { $regex: new RegExp(`^${name}$`, 'i') } },
          { 
            $inc: { 
              helpfulCount: helpful ? 1 : 0,
              notHelpfulCount: helpful ? 0 : 1
            }
          }
        );
      }
      
      res.json({ success: true });
      
    } catch (error) {
      next(error);
    }
});

module.exports = router;