/**
 * @fileoverview Authentication & User Profile Controller (MongoDB + JWT).
 * Implements full account lifecycle: Signup, Login, Get Profile, Update Profile, and Delete Account.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const QuizResult = require('../models/QuizResult');
const SavedResource = require('../models/SavedResource');

// This same token format is verified by authMiddleware for protected API routes.
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

/**
 * @desc    Register a new user with hashed password
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signup = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      const err = new Error('All fields (fullName, email, password) are required.');
      err.statusCode = 400;
      return next(err);
    }

    if (password.length < 6) {
      const err = new Error('Password must be at least 6 characters long.');
      err.statusCode = 400;
      return next(err);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      const err = new Error('This email address is already registered.');
      err.statusCode = 409;
      return next(err);
    }

    const salt = await bcrypt.genSalt(10);
    // Store only a salted hash; the plaintext password is never written to MongoDB.
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        preferredMethod: user.preferredMethod
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and issue JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const err = new Error('Please enter both email and password.');
      err.statusCode = 400;
      return next(err);
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      return next(err);
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        preferredMethod: user.preferredMethod
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user's profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update authenticated user's account details
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      return next(err);
    }

    if (req.body.fullName) user.fullName = req.body.fullName.trim();
    if (req.body.preferredMethod) user.preferredMethod = req.body.preferredMethod;
    if (req.body.password) {
      // Rehash password updates instead of storing the submitted plaintext value.
      if (req.body.password.length < 6) {
        const err = new Error('New password must be at least 6 characters.');
        err.statusCode = 400;
        return next(err);
      }
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }

    const updated = await user.save();
    res.status(200).json({
      success: true,
      message: 'Account updated successfully.',
      user: {
        id: updated._id,
        fullName: updated.fullName,
        email: updated.email,
        preferredMethod: updated.preferredMethod
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user account and associated data
 * @route   DELETE /api/auth/profile
 * @access  Private
 */
const deleteAccount = async (req, res, next) => {
  try {
    // Cascading cleanup prevents quiz and resource records from surviving account deletion.
    await QuizResult.deleteMany({ user: req.user.id });
    await SavedResource.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);

    res.status(200).json({
      success: true,
      message: 'Account and all associated records deleted permanently.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getProfile, updateProfile, deleteAccount };