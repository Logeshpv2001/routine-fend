import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Interceptor to attach Authorization header
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('routine_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Interceptor to handle global errors
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('routine_token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    const message = error.response?.data?.message || 'Network or server error occurred.';
    return Promise.reject(new Error(message));
  }
);

// Auth Services
export const loginApi = (credentials) => API.post('/auth/login', credentials);
export const registerApi = (userData) => API.post('/auth/register', userData);
export const getMeApi = () => API.get('/auth/me');

// Routine Services
export const getRoutinesApi = () => API.get('/routines');
export const createRoutineApi = (routineData) => API.post('/routines', routineData);
export const updateRoutineApi = (id, routineData) => API.put(`/routines/${id}`, routineData);
export const deleteRoutineApi = (id, purgeHistory = false) => API.delete(`/routines/${id}?purgeHistory=${purgeHistory}`);
export const toggleRoutineActiveApi = (id) => API.patch(`/routines/${id}/toggle`);
export const reorderRoutinesApi = (routineIds) => API.put('/routines/reorder', { routineIds });
export const applyTemplateApi = (templateName) => API.post('/routines/templates/apply', { templateName });

// Task Services
export const getTasksForDateApi = (dateStr) => API.get(`/tasks?date=${dateStr}`);
export const updateTaskStatusApi = (id, status) => API.patch(`/tasks/${id}/status`, { status });
export const updateTaskNoteApi = (id, note) => API.post(`/tasks/${id}/note`, { note });
export const createAdHocTaskApi = (taskData) => API.post('/tasks/adhoc', taskData);
export const deleteDailyTaskApi = (id) => API.delete(`/tasks/${id}`);

// Dashboard Services
export const getDashboardSummaryApi = (dateStr) => API.get(`/dashboard?date=${dateStr}`);
export const getDateRangeStatsApi = (params) => API.get('/dashboard/stats', { params });
export const getMonthlyCalendarApi = (year, month) => API.get(`/dashboard/calendar?year=${year}&month=${month}`);

// Reflection Services
export const getReflectionByDateApi = (dateStr) => API.get(`/reflections/${dateStr}`);
export const saveReflectionApi = (reflectionData) => API.post('/reflections', reflectionData);
export const getMissedTasksLogApi = () => API.get('/reflections/missed/all');

// MERN Progress Services
export const getMERNTopicsApi = (category) => API.get('/mern', { params: { category } });
export const createMERNTopicApi = (topicData) => API.post('/mern', topicData);
export const updateMERNTopicApi = (id, topicData) => API.put(`/mern/${id}`, topicData);
export const deleteMERNTopicApi = (id) => API.delete(`/mern/${id}`);

// Settings Services
export const getUserSettingsApi = () => API.get('/settings');
export const updateUserSettingsApi = (settingsData) => API.put('/settings', settingsData);
export const exportUserDataApi = () => API.get('/settings/export');
export const importUserDataApi = (data) => API.post('/settings/import', data);
export const resetUserDataApi = () => API.post('/settings/reset');

export default API;
