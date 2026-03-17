const mongoose = require('mongoose');

const RefreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userType: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdByIp: String,
  replacedByToken: String,
  revokedAt: Date,
  revokedByIp: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Check if token is expired
RefreshTokenSchema.methods.isExpired = function() {
  return Date.now() >= this.expiresAt;
};

// Check if token is active
RefreshTokenSchema.methods.isActive = function() {
  return !this.revokedAt && !this.isExpired();
};

// Auto delete expired tokens
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshToken', RefreshTokenSchema);