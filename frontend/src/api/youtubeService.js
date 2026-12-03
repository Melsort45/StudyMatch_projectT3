import api from './axios';

// GET /api/youtube/search?q=...  (pública)
export const searchVideos = async (query) => {
  // The server reads YOUTUBE_API_KEY; the client sends only the search text.
  const { data } = await api.get('/youtube/search', { params: { q: query } });
  return data.data;
};