const User = require('../models/User');
const Admin = require('../models/Admin');
const HealthReport = require('../models/HealthReport');
const ChatHistory = require('../models/ChatHistory');
const RefreshToken = require('../models/RefreshToken');

const adminController = {
  // Get dashboard stats
  async getDashboard(req, res) {
    try {
      const [
        totalUsers,
        activeToday,
        newUsersToday,
        totalReports,
        totalChats,
        pendingVerifications
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 24*60*60*1000) } }),
        User.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24*60*60*1000) } }),
        HealthReport.countDocuments(),
        ChatHistory.countDocuments(),
        User.countDocuments({ isEmailVerified: false })
      ]);

      res.json({
        stats: {
          totalUsers,
          activeToday,
          newUsersToday,
          totalReports,
          totalChats,
          pendingVerifications
        },
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).json({ error: 'Failed to get dashboard data' });
    }
  },

  // Get all users with pagination
  async getAllUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const search = req.query.search || '';
      const sortBy = req.query.sortBy || 'createdAt';
      const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

      const query = search ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      } : {};

      const users = await User.find(query)
        .select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires')
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit);

      const total = await User.countDocuments(query);

      res.json({
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Failed to get users' });
    }
  },

  // Get user details
  async getUserDetails(req, res) {
    try {
      const user = await User.findById(req.params.id)
        .select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Get user activity
      const [chatHistory, reports] = await Promise.all([
        ChatHistory.find({ userId: user._id }).sort('-createdAt').limit(50),
        HealthReport.find({ userId: user._id }).sort('-analyzedAt').limit(20)
      ]);

      res.json({
        user,
        activity: {
          chatHistory,
          reports,
          totalChats: await ChatHistory.countDocuments({ userId: user._id }),
          totalReports: await HealthReport.countDocuments({ userId: user._id })
        }
      });
    } catch (error) {
      console.error('Get user details error:', error);
      res.status(500).json({ error: 'Failed to get user details' });
    }
  },

  // Update user
  async updateUser(req, res) {
    try {
      const updates = req.body;
      
      // Prevent updating sensitive fields
      delete updates.password;
      delete updates.email;
      delete updates._id;

      const user = await User.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ 
        message: 'User updated successfully',
        user 
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Failed to update user' });
    }
  },

  // Delete user
  async deleteUser(req, res) {
    try {
      const user = await User.findByIdAndDelete(req.params.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Delete user's data
      await Promise.all([
        ChatHistory.deleteMany({ userId: user._id }),
        HealthReport.deleteMany({ userId: user._id }),
        RefreshToken.deleteMany({ userId: user._id })
      ]);

      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  },
  

  // Block user
  async blockUser(req, res) {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      user.lockUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Block for 30 days
      await user.save();

      // Revoke all refresh tokens
      await RefreshToken.updateMany(
        { userId: user._id, revokedAt: null },
        { revokedAt: new Date() }
      );

      res.json({ message: 'User blocked successfully' });
    } catch (error) {
      console.error('Block user error:', error);
      res.status(500).json({ error: 'Failed to block user' });
    }
  },

  // Unblock user
  async unblockUser(req, res) {
    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      user.loginAttempts = 0;
      user.lockUntil = undefined;
      await user.save();

      res.json({ message: 'User unblocked successfully' });
    } catch (error) {
      console.error('Unblock user error:', error);
      res.status(500).json({ error: 'Failed to unblock user' });
    }
  },

  // Get analytics
  async getAnalytics(req, res) {
    try {
      const { days = 30 } = req.query;
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      // User registration trends
      const userRegistrations = await User.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // Chat usage trends
      const chatUsage = await ChatHistory.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // Report upload trends
      const reportUploads = await HealthReport.aggregate([
        { $match: { analyzedAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$analyzedAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // Top searched medicines
      const topMedicines = await ChatHistory.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: '$medicineName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      res.json({
        period: { days, startDate },
        userRegistrations,
        chatUsage,
        reportUploads,
        topMedicines
      });
    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({ error: 'Failed to get analytics' });
    }
  }
};

module.exports = adminController;