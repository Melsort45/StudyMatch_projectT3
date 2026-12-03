/**
 * @fileoverview Mongoose Schema for StudyMatch Assessment Results.
 * Links completed quiz results to a registered user and allows adding
 * personal study reflections or deleting old attempts.
 */

const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Links the result to the account that submitted the quiz.
      required: true
    },
    winner: {
      type: String,
      required: true,
      enum: ['activeRecall', 'spacedRepetition', 'conceptMapping', 'pomodoro']
    },
    matchPercentage: {
      type: Number,
      required: true
    },
    scores: {
      activeRecall: { type: Number, required: true },
      spacedRepetition: { type: Number, required: true },
      conceptMapping: { type: Number, required: true },
      pomodoro: { type: Number, required: true }
    },
    personalNote: {
      type: String,
      default: '',
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizResult', quizResultSchema);