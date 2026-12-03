/**
 * @desc    Search educational videos via YouTube Data API v3
 * @route   GET /api/youtube/search
 * @access  Public
 */
const searchVideos = async (req, res, next) => {
  try {
    // The search term comes from the React resource page; fallback text is used for empty queries.
    const query = (req.query.q || 'study tips').trim();
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      const err = new Error('YouTube API Key is missing on the server.');
      err.statusCode = 500;
      return next(err);
    }

    const response = await fetch(
      // The key is read only on the server, while encodeURIComponent makes arbitrary searches URL-safe.
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=6&q=${encodeURIComponent(query)}&type=video&key=${apiKey}`
    );
    const data = await response.json();

    if (!response.ok) {
      const err = new Error(data.error?.message || 'Error communicating with YouTube API.');
      err.statusCode = response.status;
      return next(err);
    }

    res.status(200).json({
      success: true,
      count: data.items.length,
      data: data.items
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { searchVideos };