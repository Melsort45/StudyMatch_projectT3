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