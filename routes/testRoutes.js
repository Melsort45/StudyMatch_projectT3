const express = require('express');
const router = express.Router();
const { getQuizQuestions, submitQuizAnswers } = require('../controllers/testController');

router.get('/questions', getQuizQuestions);
router.post('/submit', submitQuizAnswers);

module.exports = router;