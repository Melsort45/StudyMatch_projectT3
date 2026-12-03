const express = require('express');
const router = express.Router();
const { searchVideos } = require('../controllers/youtubeController');

// Public search endpoint; the API key remains hidden in the YouTube controller.
router.get('/search', searchVideos);

module.exports = router;