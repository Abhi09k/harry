const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['admin', 'super_admin'],
    default: 'admin'
  },
  isSuperAdmin: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  permissions: [{
    type: String,
    enum: [
      'manage_users',
      'manage_admins',
      'view_reports',
      'delete_reports',
      'view_analytics',
      'manage_settings',
      'view_logs'
    ]
  }],
  lastLogin: Date,
  lastActive: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
AdminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
AdminSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Set default permissions based on role
AdminSchema.pre('save', function(next) {
  if (this.isNew) {
    if (this.isSuperAdmin) {
      this.permissions = [
        'manage_users',
        'manage_admins',
        'view_reports',
        'delete_reports',
        'view_analytics',
        'manage_settings',
        'view_logs'
      ];
    } else {
      this.permissions = [
        'manage_users',
        'view_reports',
        'view_analytics'
      ];
    }
  }
  next();
});

module.exports = mongoose.model('Admin', AdminSchema);