const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const { extractTextFromFile } = require('../utils/textExtractor');
const { getAIResponse } = require('../utils/openaiConfig');
const HealthReport = require('../models/HealthReport');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|txt|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image, PDF, and text files are allowed'));
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter
});

// @route   POST /api/report-analyzer
// @desc    Upload and analyze medical report
// @access  Public
router.post('/', 
  upload.single('report'),
  [
    body('reportType').optional().isIn(['blood_test', 'urine_test', 'imaging', 'other'])
  ],
  async (req, res, next) => {
    let filePath = null;
    
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // Clean up uploaded file if validation fails
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      filePath = req.file.path;
      const { reportType } = req.body;

      // Extract text from file
      console.log('📄 Extracting text from file...');
      const extractedText = await extractTextFromFile(filePath);
      
      if (!extractedText || extractedText.trim().length === 0) {
        throw new Error('Could not extract text from the file');
      }

      console.log('✅ Text extracted successfully');

      // Prepare prompt for AI analysis
      const prompt = `Analyze this medical report text and provide a comprehensive explanation:

${extractedText}

Report Type: ${reportType || 'Not specified'}

Please provide a detailed analysis including:
1. SUMMARY: A brief overview of what this report shows
2. ABNORMAL VALUES: List any values that are outside normal ranges, highlighting them
3. EXPLANATION: Explain what these results mean in simple, easy-to-understand language
4. IMPLICATIONS: What these results might indicate about the patient's health
5. RECOMMENDATIONS: General recommendations based on these results (always advise consulting a doctor)

Format the response with clear headings and use emojis for visual appeal.`;

      // Get AI analysis
      console.log('🤖 Getting AI analysis...');
      const analysis = await getAIResponse(prompt, 'reportAnalysis', 1000);

      // Save to database if MongoDB is configured
      let savedReport = null;
      if (process.env.MONGODB_URI) {
        try {
          savedReport = await HealthReport.create({
            fileName: req.file.originalname,
            fileType: req.file.mimetype,
            reportType: reportType,
            extractedText: extractedText.substring(0, 5000), // Limit text stored
            analysis: analysis,
            analyzedAt: new Date()
          });
        } catch (dbError) {
          console.error('Failed to save report to database:', dbError);
        }
      }

      // Clean up uploaded file
      fs.unlinkSync(filePath);

      res.json({ 
        success: true,
        analysis,
        reportId: savedReport?._id,
        extractedText: extractedText.substring(0, 500) // Send preview only
      });

    } catch (error) {
      // Clean up file if error occurs
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      next(error);
    }
});

// @route   GET /api/report-analyzer/:id
// @desc    Get previous report analysis
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    if (!process.env.MONGODB_URI) {
      return res.status(503).json({ error: 'Database not configured' });
    }
    
    const report = await HealthReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    res.json({ report });
  } catch (error) {
    next(error);
  }
});

module.exports = router;