const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { generateTokens, verifyRefreshToken, generateEmailVerificationToken, generatePasswordResetToken } = require('../utils/jwt');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/email');
const { validationResult } = require('express-validator');
const crypto = require('crypto');

const authController = {
  // Register new user
  async register(req, res) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ 
          error: 'User already exists with this email',
          code: 'EMAIL_EXISTS'
        });
      }

      // Create new user
      const user = await User.create({
        name,
        email,
        password,
        emailVerificationToken: generateEmailVerificationToken()
      });

      // Send verification email
      await sendVerificationEmail(user.email, user.emailVerificationToken);

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user._id, user.role);

      // Save refresh token
      await RefreshToken.create({
        token: refreshToken,
        userId: user._id,
        userType: user.role,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        createdByIp: req.ip
      });

      // Return user data (without password)
      const userData = user.toObject();
      delete userData.password;
      delete userData.emailVerificationToken;

      res.status(201).json({
        message: 'Registration successful. Please verify your email.',
        user: userData,
        accessToken,
        refreshToken
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  },

  // Login user
  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Find user with password field
      const user = await User.findOne({ email }).select('+password');
      
      if (!user) {
        return res.status(401).json({ 
          error: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS'
        });
      }

      // Check if account is locked
      if (user.isLocked()) {
        return res.status(403).json({ 
          error: 'Account is temporarily locked. Please try again later.',
          code: 'ACCOUNT_LOCKED',
          lockUntil: user.lockUntil
        });
      }

      // Verify password
      const isValidPassword = await user.comparePassword(password);
      
      if (!isValidPassword) {
        // Increment login attempts
        await user.incLoginAttempts();
        
        return res.status(401).json({ 
          error: 'Invalid email or password',
          code: 'INVALID_CREDENTIALS'
        });
      }

      // Reset login attempts on successful login
      if (user.loginAttempts > 0 || user.lockUntil) {
        await user.updateOne({
          $set: { loginAttempts: 0 },
          $unset: { lockUntil: 1 }
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user._id, user.role);

      // Save refresh token
      await RefreshToken.create({
        token: refreshToken,
        userId: user._id,
        userType: user.role,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdByIp: req.ip
      });

      // Return user data
      const userData = user.toObject();
      delete userData.password;
      delete userData.emailVerificationToken;

      res.json({
        message: 'Login successful',
        user: userData,
        accessToken,
        refreshToken,
        requiresEmailVerification: !user.isEmailVerified
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  },

  // Logout user
  async logout(req, res) {
    try {
      const refreshToken = req.body.refreshToken;
      
      if (refreshToken) {
        // Revoke refresh token
        await RefreshToken.findOneAndUpdate(
          { token: refreshToken },
          { 
            revokedAt: new Date(),
            revokedByIp: req.ip
          }
        );
      }

      res.json({ message: 'Logout successful' });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Logout failed' });
    }
  },

  // Refresh access token
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token required' });
      }

      // Verify token
      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      // Check if token exists in database and is active
      const tokenDoc = await RefreshToken.findOne({ 
        token: refreshToken,
        revokedAt: null
      });

      if (!tokenDoc || tokenDoc.isExpired()) {
        return res.status(401).json({ error: 'Refresh token expired or revoked' });
      }

      // Get user
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      // Generate new tokens
      const tokens = generateTokens(user._id, user.role);

      // Revoke old refresh token
      tokenDoc.revokedAt = new Date();
      tokenDoc.replacedByToken = tokens.refreshToken;
      await tokenDoc.save();

      // Save new refresh token
      await RefreshToken.create({
        token: tokens.refreshToken,
        userId: user._id,
        userType: user.role,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdByIp: req.ip
      });

      res.json(tokens);
    } catch (error) {
      console.error('Refresh token error:', error);
      res.status(500).json({ error: 'Token refresh failed' });
    }
  },

  // Verify email
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;

      const user = await User.findOne({ emailVerificationToken: token });
      
      if (!user) {
        return res.status(400).json({ error: 'Invalid or expired verification token' });
      }

      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      await user.save();

      res.json({ message: 'Email verified successfully' });
    } catch (error) {
      console.error('Email verification error:', error);
      res.status(500).json({ error: 'Email verification failed' });
    }
  },

  // Resend verification email
  async resendVerification(req, res) {
    try {
      const user = await User.findById(req.userId);

      if (user.isEmailVerified) {
        return res.status(400).json({ error: 'Email already verified' });
      }

      // Generate new token
      user.emailVerificationToken = generateEmailVerificationToken();
      await user.save();

      // Send email
      await sendVerificationEmail(user.email, user.emailVerificationToken);

      res.json({ message: 'Verification email sent' });
    } catch (error) {
      console.error('Resend verification error:', error);
      res.status(500).json({ error: 'Failed to resend verification email' });
    }
  },

  // Forgot password
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });
      
      if (!user) {
        // Return success even if user doesn't exist (security)
        return res.json({ message: 'If your email exists, you will receive a password reset link' });
      }

      // Generate reset token
      const resetToken = generatePasswordResetToken();
      
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      // Send email
      await sendPasswordResetEmail(user.email, resetToken);

      res.json({ message: 'If your email exists, you will receive a password reset link' });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ error: 'Failed to process request' });
    }
  },

  // Reset password
  async resetPassword(req, res) {
    try {
      const { token } = req.params;
      const { password } = req.body;

      const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ error: 'Invalid or expired reset token' });
      }

      // Update password
      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      // Revoke all refresh tokens for this user
      await RefreshToken.updateMany(
        { userId: user._id, revokedAt: null },
        { revokedAt: new Date() }
      );

      res.json({ message: 'Password reset successful' });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ error: 'Failed to reset password' });
    }
  },

  // Change password (authenticated)
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await User.findById(req.userId).select('+password');

      // Verify current password
      const isValidPassword = await user.comparePassword(currentPassword);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Update password
      user.password = newPassword;
      await user.save();

      // Revoke all refresh tokens except current
      await RefreshToken.updateMany(
        { 
          userId: user._id, 
          revokedAt: null,
          token: { $ne: req.body.refreshToken }
        },
        { revokedAt: new Date() }
      );

      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ error: 'Failed to change password' });
    }
  },

  // Get current user
  async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.userId).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({ error: 'Failed to get user data' });
    }
  },

  // Update profile
  async updateProfile(req, res) {
    try {
      const updates = req.body;
      
      // Remove fields that cannot be updated
      delete updates.password;
      delete updates.email;
      delete updates.role;
      delete updates.isEmailVerified;
      delete updates.loginAttempts;
      delete updates.lockUntil;

      const user = await User.findByIdAndUpdate(
        req.userId,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password -emailVerificationToken -passwordResetToken -passwordResetExpires');

      res.json({ 
        message: 'Profile updated successfully',
        user 
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  },

  // Delete account
  async deleteAccount(req, res) {
    try {
      const { password } = req.body;

      const user = await User.findById(req.userId).select('+password');

      // Verify password
      const isValidPassword = await user.comparePassword(password);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Password is incorrect' });
      }

      // Delete user
      await user.deleteOne();

      // Revoke all refresh tokens
      await RefreshToken.updateMany(
        { userId: user._id, revokedAt: null },
        { revokedAt: new Date() }
      );

      res.json({ message: 'Account deleted successfully' });
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({ error: 'Failed to delete account' });
    }
  }
};

module.exports = authController;