/**
 * @fileoverview Mongoose Schema for User Saved Study Resources.
 * Enables users to bookmark YouTube videos or custom study links,
 * update study notes/completion status, and delete items across sessions.
 */

const mongoose = require('mongoose');

const savedResourceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // References the owner so resource queries can be isolated by account.
      required: true
    },
    videoId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    channelTitle: {
      type: String,
      default: 'YouTube'
    },
    studyNotes: {
      type: String,
      default: '',
      trim: true
    },
    isCompleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavedResource', savedResourceSchema);