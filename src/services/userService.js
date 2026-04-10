import api from './api';

const normalizeUser = (user) => ({
  id: user?._id || user?.id,
  name: user?.name || user?.fullName || '',
  email: user?.email || '',
  role: user?.role || '',
});

const getPayload = (responseData) => responseData?.data ?? responseData;

export const getUsers = async () => {
  const response = await api.get('/users');
  const payload = getPayload(response.data);
  const users = Array.isArray(payload) ? payload : payload?.users || [];

  return users.map(normalizeUser);
};
