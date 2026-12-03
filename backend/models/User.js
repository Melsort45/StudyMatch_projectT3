/**
 * @fileoverview Mongoose Schema for StudyMatch Users.
 * Stores user credentials (hashed password), profile details,
 * and account metadata for session persistence and profile updates.
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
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
      minlength: 6
    },
    preferredMethod: {
      type: String,
      enum: ['activeRecall', 'spacedRepetition', 'conceptMapping', 'pomodoro', 'none'],
      default: 'none'
    }
  },
  // Adds createdAt and updatedAt, useful for account metadata and future sorting.
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);