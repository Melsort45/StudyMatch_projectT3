import api from './axios';

// GET /api/resources  (privada)
export const getResources = async () => {
  const { data } = await api.get('/resources');
  return data.data;
};

// POST /api/resources  (privada)
export const saveResource = async (video) => {
  const { data } = await api.post('/resources', video);
  return data.data;
};

// PUT /api/resources/:id  (privada)
export const updateResource = async (id, changes) => {
  const { data } = await api.put(`/resources/${id}`, changes);
  return data.data;
};

// DELETE /api/resources/:id  (privada)
export const deleteResource = async (id) => {
  const { data } = await api.delete(`/resources/${id}`);
  return data;
};