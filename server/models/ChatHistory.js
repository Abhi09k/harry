const mongoose = require('mongoose');

const ChatHistorySchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  userMessage: {
    type: String,
    required: true
  },
  aiResponse: {
    type: String,
    required: true
  },
  emergencyDetected: {
    type: Boolean,
    default: false
  },
  metadata: {
    userAgent: String,
    ip: String
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30 // Auto-delete after 30 days
  }
});

// Index for faster queries
ChatHistorySchema.index({ sessionId: 1, createdAt: -1 });

module.exports = mongoose.model('ChatHistory', ChatHistorySchema);