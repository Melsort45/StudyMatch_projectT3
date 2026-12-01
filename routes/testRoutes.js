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

router.get('/questions', getQuestions);
router.post('/submit', submitQuiz);
router.get('/history', protect, getQuizHistory);
router.put('/history/:id', protect, updateQuizNote);
router.delete('/history/:id', protect, deleteQuizResult);

module.exports = router;