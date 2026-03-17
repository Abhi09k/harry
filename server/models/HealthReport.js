const mongoose = require('mongoose');

const HealthReportSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  reportType: {
    type: String,
    enum: ['blood_test', 'urine_test', 'imaging', 'other'],
    default: 'other'
  },
  extractedText: {
    type: String,
    required: true
  },
  analysis: {
    type: String,
    required: true
  },
  abnormalValues: [{
    test: String,
    value: String,
    normalRange: String,
    flag: String
  }],
  analyzedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: () => new Date(+new Date() + 30*24*60*60*1000) // 30 days from now
  }
});

// Auto-delete after 30 days
HealthReportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('HealthReport', HealthReportSchema);