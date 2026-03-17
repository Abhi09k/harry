const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  info: {
    type: String,
    required: true
  },
  searchCount: {
    type: Number,
    default: 1
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  notHelpfulCount: {
    type: Number,
    default: 0
  },
  lastSearched: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
MedicineSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Increment search count
MedicineSchema.methods.incrementSearch = function() {
  this.searchCount += 1;
  this.lastSearched = Date.now();
  return this.save();
};

module.exports = mongoose.model('Medicine', MedicineSchema);