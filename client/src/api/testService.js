import api from './axios';

// GET /api/test/questions  (pública)
export const getQuestions = async () => {
  const { data } = await api.get('/test/questions');
  return data;
};

// POST /api/test/submit  (pública; con token se guarda en el historial)
export const submitQuiz = async (answers, personalNote = '') => {
  const { data } = await api.post('/test/submit', { answers, personalNote });
  return data.result;
};

// GET /api/test/history  (privada)
export const getHistory = async () => {
  const { data } = await api.get('/test/history');
  return data.data;
};

// PUT /api/test/history/:id  (privada)
export const updateQuizNote = async (id, personalNote) => {
  const { data } = await api.put(`/test/history/${id}`, { personalNote });
  return data.data;
};

// DELETE /api/test/history/:id  (privada)
export const deleteQuizResult = async (id) => {
  const { data } = await api.delete(`/test/history/${id}`);
  return data;
};