import api from './axios';

// GET /api/youtube/search?q=...  (pública)
export const searchVideos = async (query) => {
  const { data } = await api.get('/youtube/search', { params: { q: query } });
  return data.data;
};