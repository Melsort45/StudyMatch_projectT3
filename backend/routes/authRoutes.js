/**
 * @fileoverview Express Router for Authentication and Account Management.
 */

const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  getProfile,
  updateProfile,
  deleteAccount
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

// Public account entry points: they return a JWT after a successful signup or login.
router.post('/signup', signup);
router.post('/login', login);

// JWT-protected account operations; protect validates the token before the controller runs.
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.delete('/profile', protect, deleteAccount);

module.exports = router;