const express = require('express');
const router = express.Router();
const os = require('os');

// @route   GET /api/health
// @desc    Get system health status
// @access  Public
router.get('/', (req, res) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      total: os.totalmem(),
      free: os.freemem(),
      usage: ((1 - os.freemem() / os.totalmem()) * 100).toFixed(2) + '%'
    },
    cpu: {
      cores: os.cpus().length,
      model: os.cpus()[0].model,
      load: os.loadavg()
    },
    node: {
      version: process.version,
      platform: process.platform
    }
  };
  
  res.json(healthData);
});

// @route   GET /api/health/database
// @desc    Check database connection
// @access  Public
router.get('/database', async (req, res) => {
  try {
    if (!process.env.MONGODB_URI) {
      return res.json({ 
        status: 'not_configured',
        message: 'MongoDB not configured'
      });
    }
    
    const mongoose = require('mongoose');
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    res.json({
      status: states[state] || 'unknown',
      connected: state === 1
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;