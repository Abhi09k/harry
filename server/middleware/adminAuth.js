const Admin = require('../models/Admin');
const { verifyAccessToken } = require('../utils/jwt');

const adminAuth = async (req, res, next) => {
  try {
    // First authenticate normally
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if admin
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get admin from database
    const admin = await Admin.findById(decoded.userId).select('-password');
    if (!admin) {
      return res.status(401).json({ error: 'Admin not found' });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({ error: 'Admin account is deactivated' });
    }

    req.admin = admin;
    req.adminId = decoded.userId;
    req.userRole = 'admin';

    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ error: 'Admin authentication failed' });
  }
};

// Super admin only (additional permissions)
const superAdminAuth = async (req, res, next) => {
  try {
    await adminAuth(req, res, () => {});
    
    if (!req.admin || !req.admin.isSuperAdmin) {
      return res.status(403).json({ error: 'Super admin access required' });
    }
    
    next();
  } catch (error) {
    res.status(500).json({ error: 'Authorization failed' });
  }
};

module.exports = { adminAuth, superAdminAuth };