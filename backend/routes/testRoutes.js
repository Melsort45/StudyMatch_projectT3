/**
 * @fileoverview Express Router for Study Method Assessment & Quiz History.
 */

const express = require('express');
const router = express.Router();
const {
  getQuestions,
  submitQuiz,
  getQuizHistory,
  updateQuizNote,
  deleteQuizResult
} = require('../controllers/testController');
const { protect } = require('../middlewares/authMiddleware');

// Quiz questions and submission are public; authenticated submissions are saved to history.
router.get('/questions', getQuestions);
router.post('/submit', submitQuiz);

// Every history operation is private and must belong to the JWT-authenticated user.
router.get('/history', protect, getQuizHistory);
router.put('/history/:id', protect, updateQuizNote);
router.delete('/history/:id', protect, deleteQuizResult);

module.exports = router;