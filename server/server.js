const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/chat', require('./routes/chat'));
app.use('/api/symptom-checker', require('./routes/symptomChecker'));
app.use('/api/report-analyzer', require('./routes/reportAnalyzer'));
app.use('/api/medicine', require('./routes/medicineSearch'));
app.use('/api/image-diagnosis', require('./routes/imageDiagnosis'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    uptime: process.uptime(),
    mode: process.env.OPENAI_API_KEY ? 'real' : 'demo'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('\n🚀 AI Doctor Backend Server');
  console.log('===========================');
  console.log(`📡 Port: ${PORT}`);
  console.log(`🤖 OpenAI: ${process.env.OPENAI_API_KEY ? '✅ Real mode' : '⚠️ Demo mode (no API key)'}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log('===========================\n');
});