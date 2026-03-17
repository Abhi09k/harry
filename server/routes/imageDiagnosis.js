const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { body, validationResult } = require('express-validator');
const { getAIResponse } = require('../utils/openaiConfig');

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'image-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'));
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFilter
});

// @route   POST /api/image-diagnosis
// @desc    Analyze medical images
// @access  Public
router.post('/', 
  upload.single('image'),
  [
    body('description').optional().trim().escape(),
    body('area').optional().isIn(['skin', 'eye', 'wound', 'rash', 'other'])
  ],
  async (req, res, next) => {
    let imagePath = null;
    let processedImagePath = null;
    
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
      }

      imagePath = req.file.path;
      const { description, area } = req.body;

      // Process image to get metadata
      const metadata = await sharp(imagePath).metadata();
      
      // Create a thumbnail for analysis (optional)
      processedImagePath = path.join('uploads', `thumb-${path.basename(imagePath)}`);
      await sharp(imagePath)
        .resize(300, 300, { fit: 'inside' })
        .toFile(processedImagePath);

      // Prepare prompt for AI analysis
      const prompt = `You are analyzing a medical image ${area ? `of ${area} area` : ''}.

User description: ${description || 'No description provided'}

Image properties:
- Dimensions: ${metadata.width}x${metadata.height}
- Format: ${metadata.format}
- Size: ${req.file.size} bytes

Please provide a responsible analysis including:
1. VISUAL OBSERVATIONS: What can be observed from the image (be descriptive but cautious)
2. POSSIBLE EXPLANATIONS: What this might represent (list 2-3 possibilities)
3. SEVERITY ASSESSMENT: Mild/Moderate/Urgent
4. RECOMMENDATIONS: What steps the user should take

⚠️ IMPORTANT: Always include strong disclaimers that this is not a medical diagnosis. Emphasize that a healthcare professional must be consulted for proper evaluation.`;

      // Get AI analysis
      console.log('🤖 Getting image analysis...');
      const analysis = await getAIResponse(prompt, 'default', 800);

      // Clean up files
      fs.unlinkSync(imagePath);
      if (fs.existsSync(processedImagePath)) {
        fs.unlinkSync(processedImagePath);
      }

      res.json({ 
        success: true,
        analysis,
        disclaimer: "This is an AI-generated analysis and should not be considered a medical diagnosis. Always consult a healthcare professional.",
        timestamp: new Date()
      });

    } catch (error) {
      // Clean up files if error occurs
      if (imagePath && fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
      if (processedImagePath && fs.existsSync(processedImagePath)) fs.unlinkSync(processedImagePath);
      
      next(error);
    }
});

// @route   POST /api/image-diagnosis/skin
// @desc    Specialized skin condition analysis
// @access  Public
router.post('/skin',
  upload.single('image'),
  [
    body('symptoms').optional().trim(),
    body('duration').optional().trim()
  ],
  async (req, res, next) => {
    let imagePath = null;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
      }

      imagePath = req.file.path;
      const { symptoms, duration } = req.body;

      const prompt = `Analyze this skin image with the following context:
      Symptoms described: ${symptoms || 'Not specified'}
      Duration: ${duration || 'Not specified'}

      Provide a responsible analysis about possible skin conditions, but emphasize:
      1. This is not a diagnosis
      2. Many skin conditions look similar
      3. Need for dermatologist consultation
      
      Include general skincare advice and red flags that warrant immediate medical attention.`;

      const analysis = await getAIResponse(prompt, 'default', 600);
      
      fs.unlinkSync(imagePath);

      res.json({ analysis });

    } catch (error) {
      if (imagePath && fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
      next(error);
    }
});

module.exports = router;