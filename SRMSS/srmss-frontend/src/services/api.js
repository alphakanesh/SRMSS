import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('srmss_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('srmss_token');
      localStorage.removeItem('srmss_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
  updateUser: (id, data) => api.put(`/auth/users/${id}`, data),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getActiveTrips: () => api.get('/dashboard/active-trips'),
};

// Routes
export const routeAPI = {
  getAll: (params) => api.get('/routes', { params }),
  getOne: (id) => api.get(`/routes/${id}`),
  create: (data) => api.post('/routes', data),
  update: (id, data) => api.put(`/routes/${id}`, data),
  delete: (id) => api.delete(`/routes/${id}`),
};

// Schedules
export const scheduleAPI = {
  getAll: (params) => api.get('/schedules', { params }),
  getToday: () => api.get('/schedules/today'),
  getOne: (id) => api.get(`/schedules/${id}`),
  create: (data) => api.post('/schedules', data),
  update: (id, data) => api.put(`/schedules/${id}`, data),
  updateTrip: (id, tripId, data) => api.patch(`/schedules/${id}/trips/${tripId}`, data),
  delete: (id) => api.delete(`/schedules/${id}`),
};

// Drivers
export const driverAPI = {
  getAll: (params) => api.get('/drivers', { params }),
  getOne: (id) => api.get(`/drivers/${id}`),
  getExpiringLicenses: () => api.get('/drivers/expiring-licenses'),
  create: (data) => api.post('/drivers', data),
  update: (id, data) => api.put(`/drivers/${id}`, data),
  delete: (id) => api.delete(`/drivers/${id}`),
};

// Vehicles
export const vehicleAPI = {
  getAll: (params) => api.get('/vehicles', { params }),
  getOne: (id) => api.get(`/vehicles/${id}`),
  getDueMaintenance: () => api.get('/vehicles/due-maintenance'),
  create: (data) => api.post('/vehicles', data),
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  delete: (id) => api.delete(`/vehicles/${id}`),
};

// Maintenance
export const maintenanceAPI = {
  getAll: (params) => api.get('/maintenance', { params }),
  getOne: (id) => api.get(`/maintenance/${id}`),
  create: (data) => api.post('/maintenance', data),
  update: (id, data) => api.put(`/maintenance/${id}`, data),
  delete: (id) => api.delete(`/maintenance/${id}`),
};

// Fuel
export const fuelAPI = {
  getAll: (params) => api.get('/fuel', { params }),
  getMonthlyStats: () => api.get('/fuel/stats/monthly'),
  getOne: (id) => api.get(`/fuel/${id}`),
  create: (data) => api.post('/fuel', data),
  update: (id, data) => api.put(`/fuel/${id}`, data),
  delete: (id) => api.delete(`/fuel/${id}`),
};

// Reports
export const reportAPI = {
  getSummary: (params) => api.get('/reports/summary', { params }),
  downloadPDF: (type, params) => api.get(`/reports/pdf/${type}`, {
    params,
    responseType: 'blob'
  }),
};

export default api;