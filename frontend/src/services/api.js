import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Funciones auxiliares para hacer requests
const makeRequest = async (method, url, data = null) => {
  try {
    const config = {
      method,
      url,
      ...(data && { data })
    };
    const response = await api(config);
    return response.data;
  } catch (error) {
    console.error(`API ${method} ${url} error:`, error);
    throw error;
  }
};

export const studentAPI = {
  getStudents: () => makeRequest('get', '/students'),
  getStudent: (id) => makeRequest('get', `/user/${id}`),
  startSession: (userId, lessonId) => makeRequest('post', `/start/${userId}/${lessonId}`),
  getSessionPrompt: (sessionId) => makeRequest('get', `/session_prompt/${sessionId}`),
  submitAnswer: (sessionId, answer) => makeRequest('post', `/submit/${sessionId}`, { answer }),
  skipStep: (sessionId) => makeRequest('post', `/skip/${sessionId}`),
};

export const teacherAPI = {
  getProgress: () => makeRequest('get', '/teacher/progress'),
  getLessons: () => makeRequest('get', '/lessons'),
  createLesson: (lessonData) => makeRequest('post', '/teacher/lessons', lessonData),
};

export const adminAPI = {
  getAdminData: () => makeRequest('get', '/admin'),
  createUser: (userData) => makeRequest('post', '/admin/create_user', userData),
  createDevice: (deviceData) => makeRequest('post', '/admin/create_device', deviceData),
  assignDevice: (assignmentData) => makeRequest('post', '/admin/assign', assignmentData),
};

export default api;