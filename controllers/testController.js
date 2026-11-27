
const fs = require('fs');
const path = require('path');

const quizDataPath = path.join(__dirname, '../data/quizData.json');
const resultsDataPath = path.join(__dirname, '../data/results.json');

/**
 * Helper to read JSON files safely.
 * @param {string} filePath - Absolute path to the JSON file.
 * @returns {any} Parsed JSON content.
 */
const readJSON = (filePath) => JSON.parse(fs.readFileSync(filePath, 'utf-8'));

/**
 * @desc    Fetch shuffled study quiz questions and method definitions
 * @route   GET /api/test/questions
 * @access  Public
 */
const getQuizQuestions = (req, res, next) => {
  try {
    const { questions, methods } = readJSON(quizDataPath);
    
    // Create a shuffled copy of the questions array (Fisher-Yates shuffle)
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    res.status(200).json({
      success: true,
      questions: shuffled,
      methods
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Evaluate submitted quiz answers, compute scores, and save result
 * @route   POST /api/test/submit
 * @access  Public
 */
const submitQuizAnswers = (req, res, next) => {
  try {
    const { answers, orderedQuestionIds, userEmail } = req.body;

    // Input validation
    if (!Array.isArray(answers) || !Array.isArray(orderedQuestionIds) || answers.length !== 15) {
      const err = new Error('Invalid submission: Exactly 15 answers and question IDs are required.');
      err.statusCode = 400;
      return next(err);
    }

    const { questions, methods } = readJSON(quizDataPath);
    const questionMap = new Map(questions.map(q => [q.id, q]));

    const scores = { activeRecall: 0, spacedRepetition: 0, conceptMapping: 0, pomodoro: 0 };
    let maximumScore = 0;

    // Calculate scores based on question type
    orderedQuestionIds.forEach((qId, index) => {
      const question = questionMap.get(qId);
      const response = answers[index];

      if (!question || !response) {
        const err = new Error(`Missing or invalid answer for question index ${index}.`);
        err.statusCode = 400;
        throw err;
      }

      maximumScore += (question.type === 'choice' ? 1 : 4);

      if (question.type === 'choice') {
        if (!scores.hasOwnProperty(response.choice)) {
          const err = new Error(`Invalid choice value at question ${index + 1}.`);
          err.statusCode = 400;
          throw err;
        }
        scores[response.choice] += 1;
      } else if (question.type === 'order') {
        if (!Array.isArray(response.order)) {
          const err = new Error(`Invalid order array at question ${index + 1}.`);
          err.statusCode = 400;
          throw err;
        }
        response.order.forEach((method, rank) => {
          if (scores.hasOwnProperty(method)) {
            scores[method] += response.order.length - rank;
          }
        });
      } else if (question.type === 'scale') {
        const val = Number(response.agreement);
        if (isNaN(val) || val < 0 || val > 100) {
          const err = new Error(`Scale agreement must be between 0 and 100 at question ${index + 1}.`);
          err.statusCode = 400;
          throw err;
        }
        scores[question.method] += val / 25;
      }
    });

    // Determine winning study methodology
    const winnerKey = Object.keys(scores).sort((a, b) => scores[b] - scores[a])[0];
    const matchPercentage = Math.round((scores[winnerKey] / maximumScore) * 100);

    const resultRecord = {
      id: Date.now().toString(),
      userEmail: userEmail || 'anonymous',
      createdAt: new Date().toISOString(),
      winner: winnerKey,
      methodDetails: methods[winnerKey],
      matchPercentage,
      scores
    };

    // Persist attempt to local JSON database
    const existingResults = readJSON(resultsDataPath);
    existingResults.push(resultRecord);
    fs.writeFileSync(resultsDataPath, JSON.stringify(existingResults, null, 2));

    res.status(201).json({
      success: true,
      result: resultRecord
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuizQuestions, submitQuizAnswers };