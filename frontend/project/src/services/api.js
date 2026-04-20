import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add token to requests if available
API.interceptors.request.use((req) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user?.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

// 🔥 Movie API Endpoints 🔥
export const movieAPI = {
  getAll: (params) => API.get('/movies', { params }),
  getById: (id) => API.get(`/movies/${id}`),
  add: (data) => API.post('/movies', data),
  update: (id, data) => API.put(`/movies/${id}`, data),
  delete: (id) => API.delete(`/movies/${id}`),
  vote: (id) => API.post(`/movies/${id}/vote`),
  getStats: () => API.get('/movies/stats/overview'),
};

// 🔥 Review API Endpoints 🔥
export const reviewAPI = {
  getByMovie: (movieId) => API.get(`/reviews/movie/${movieId}`),
  add: (data) => API.post('/reviews', data),
  update: (id, data) => API.put(`/reviews/${id}`, data),
  delete: (id) => API.delete(`/reviews/${id}`),
  getMyReviews: () => API.get('/reviews/my-reviews'),
};

// 🔥 Event API Endpoints 🔥
export const eventAPI = {
  getAll: (params) => API.get('/events', { params }),
  getById: (id) => API.get(`/events/${id}`),
  create: (data) => API.post('/events', data),
  update: (id, data) => API.put(`/events/${id}`, data),
  delete: (id) => API.delete(`/events/${id}`),
  join: (id) => API.post(`/events/${id}/join`),
  leave: (id) => API.post(`/events/${id}/leave`),
  getMyEvents: () => API.get('/events/my-events'),
};

// 🔥 Message API Endpoints 🔥
export const messageAPI = {
  getByEvent: (eventId) => API.get(`/messages/event/${eventId}`),
  add: (data) => API.post('/messages', data),
  delete: (id) => API.delete(`/messages/${id}`),
};

// 🔥 Admin Management API Endpoints 🔥
export const adminManagementAPI = {
  getAllAdmins: () => API.get('/admin-management/admins'),
  addAdmin: (data) => API.post('/admin-management/add-admin', data),
  removeAdmin: (id) => API.delete(`/admin-management/remove-admin/${id}`),
};

// Export default for general use
export default API;