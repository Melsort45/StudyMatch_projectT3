import api from './axios';

const saveSession = (data) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('userName', data.user.fullName);
  window.dispatchEvent(new Event('studymatch:auth-change'));
};

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
  window.dispatchEvent(new Event('studymatch:auth-change'));
};

// POST /api/auth/signup  (pública)
export const signup = async (fullName, email, password) => {
  const { data } = await api.post('/auth/signup', { fullName, email, password });
  saveSession(data);
  return data.user;
};

// POST /api/auth/login  (pública)
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  saveSession(data);
  return data.user;
};

// Cerrar sesión (no hay endpoint, solo se borra el token)
export const logout = () => {
  clearSession();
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
  clearSession();
  return data;
};