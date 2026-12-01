import api from './axios';

// POST /api/auth/signup  (pública)
export const signup = async (fullName, email, password) => {
  const { data } = await api.post('/auth/signup', { fullName, email, password });
  localStorage.setItem('token', data.token);
  return data.user;
};

// POST /api/auth/login  (pública)
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  localStorage.setItem('token', data.token);
  return data.user;
};

// Cerrar sesión (no hay endpoint, solo se borra el token)
export const logout = () => {
  localStorage.removeItem('token');
};

// GET /api/auth/profile  (privada)
export const getProfile = async () => {
  const { data } = await api.get('/auth/profile');
  return data.user;
};

// PUT /api/auth/profile  (privada)
export const updateProfile = async (changes) => {
  const { data } = await api.put('/auth/profile', changes);
  return data.user;
};

// DELETE /api/auth/profile  (privada)
export const deleteAccount = async () => {
  const { data } = await api.delete('/auth/profile');
  localStorage.removeItem('token');
  return data;
};