/**
 * @fileoverview Study Method Assessment & Quiz History Controller (MongoDB).
 * Evaluates quiz answers, persists results to MongoDB for authenticated users,
 * updates user preferredMethod, and supports full CRUD on quiz history.
 */

const jwt = require('jsonwebtoken');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');
const quizData = require('../data/quizData.json');

/**
 * Helper to extract user ID if an optional Bearer token is present.
 * This lets guests take the quiz while signed-in users also receive saved history.
 */
const getOptionalUserId = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded.id;
    } catch {
      return null;
    }
  }
  return null;
};

/**
 * @desc    Evaluate quiz answers and save result to MongoDB if logged in
 * @route   POST /api/test/submit
 * @access  Public / Optional Auth
 */
const submitQuiz = async (req, res, next) => {
  try {
    const { answers, personalNote } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      const err = new Error('Quiz answers array is required.');
      err.statusCode = 400;
      return next(err);
    }

    const scores = {
      activeRecall: 0,
      spacedRepetition: 0,
      conceptMapping: 0,
      pomodoro: 0
    };

    const methodKeys = Object.keys(scores);
    answers.forEach((answer) => {
      // Strings and { choice } objects represent one direct vote for a study method.
      if (typeof answer === 'string' && Object.prototype.hasOwnProperty.call(scores, answer)) {
        scores[answer] += 1;
        return;
      }

      if (!answer || typeof answer !== 'object') return;

      if (typeof answer.choice === 'string' && Object.prototype.hasOwnProperty.call(scores, answer.choice)) {
        scores[answer.choice] += 1;
      }

      if (Array.isArray(answer.order)) {
        // Rank answers receive weighted points: higher positions contribute more than lower positions.
        const order = [...new Set(answer.order.filter((method) => methodKeys.includes(method)))];
        const totalWeight = order.length * (order.length + 1) / 2;
        order.forEach((method, index) => {
          scores[method] += (order.length - index) / totalWeight;
        });
      }

      if (
        typeof answer.method === 'string' &&
        Object.prototype.hasOwnProperty.call(scores, answer.method) &&
        Number.isFinite(answer.agreement)
      ) {
        // Scale answers contribute a fraction of one point between 0 and 1.
        const agreement = Math.max(0, Math.min(100, answer.agreement));
        scores[answer.method] += agreement / 100;
      }
    });

    const winner = Object.keys(scores).reduce((a, b) =>
      scores[a] >= scores[b] ? a : b
    );

    // The winner percentage is relative to all valid points collected across the quiz.
    const totalScore = Object.values(scores).reduce((acc, val) => acc + val, 0);
    if (totalScore === 0) {
      const err = new Error('No valid quiz answers were provided.');
      err.statusCode = 400;
      return next(err);
    }

    const matchPercentage =
      Math.round((scores[winner] / totalScore) * 100);

    const userId = getOptionalUserId(req);
    let savedRecord = null;

    if (userId) {
      // Persist only when JWT authentication was valid; guests receive the same result without storage.
      savedRecord = await QuizResult.create({
        user: userId,
        winner,
        matchPercentage,
        scores,
        personalNote: personalNote || ''
      });

      await User.findByIdAndUpdate(userId, { preferredMethod: winner });
    }

    res.status(201).json({
      success: true,
      savedToAccount: Boolean(savedRecord),
      result: {
        id: savedRecord ? savedRecord._id : null,
        winner,
        matchPercentage,
        scores,
        personalNote: savedRecord ? savedRecord.personalNote : '',
        createdAt: savedRecord ? savedRecord.createdAt : new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all saved quiz results for the authenticated user
 * @route   GET /api/test/history
 * @access  Private
 */
const getQuizHistory = async (req, res, next) => {
  try {
    const history = await QuizResult.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update personal reflection note on a saved quiz result
 * @route   PUT /api/test/history/:id
 * @access  Private
 */
const updateQuizNote = async (req, res, next) => {
  try {
    const record = await QuizResult.findOne({ _id: req.params.id, user: req.user.id });

    if (!record) {
      const err = new Error('Quiz result not found.');
      err.statusCode = 404;
      return next(err);
    }

    if (req.body.personalNote !== undefined) {
      record.personalNote = req.body.personalNote.trim();
    }

    const updated = await record.save();
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a specific quiz result from history
 * @route   DELETE /api/test/history/:id
 * @access  Private
 */
const deleteQuizResult = async (req, res, next) => {
  try {
    const deleted = await QuizResult.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!deleted) {
      const err = new Error('Quiz result not found.');
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({
      success: true,
      message: 'Quiz result deleted from history.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get quiz questions and study method details
 * @route   GET /api/test/questions
 * @access  Public
 */
const getQuestions = (req, res) => {
  res.status(200).json({
    success: true,
    questions: quizData.questions,
    methods: quizData.methods
  });
};

module.exports = {
  getQuestions,
  submitQuiz,
  getQuizHistory,
  updateQuizNote,
  deleteQuizResult
};