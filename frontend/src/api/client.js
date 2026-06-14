import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const getProfile = () => API.get('/auth/profile');

// Exams
export const getExams = () => API.get('/exams');               // ADMIN only
export const getStudentExams = () => API.get('/exams/my-exams'); // STUDENT only — filtered by group
export const getPublishedExams = () => API.get('/exams/published');
export const getExam = (id) => API.get(`/exams/${id}`);
export const createExam = (data) => API.post('/exams', data);
export const publishExam = (id) => API.put(`/exams/${id}/publish`);
export const deleteExam = (id) => API.delete(`/exams/${id}`);

// Questions
export const createQuestion = (data) => API.post('/questions', data);
export const getQuestionsByExam = (examId) => API.get(`/questions/exam/${examId}`);
export const deleteQuestion = (id) => API.delete(`/questions/${id}`);

// Exam Engine
export const startExam = (examId) => API.post('/engine/start', { examId });
export const submitAnswer = (data) => API.post('/engine/answer', data);
export const submitExam = (attemptId, isAutoSubmit = false) => API.post('/engine/submit', { attemptId, isAutoSubmit });
export const runCode = (data) => API.post('/engine/code/run', data);
export const submitCode = (data) => API.post('/engine/code/submit', data);
export const reportAntiCheat = (data) => API.post('/engine/anticheat', data);

// AI
export const generateAIQuestions = (data) => API.post('/ai/generate', data);
export const askVoiceAssistant = (data) => API.post('/ai/voice/ask', data);
export const saveVoiceTranscript = (data) => API.post('/ai/voice/save-transcript', data);

// Analytics
export const getStudentAnalytics = () => API.get('/analytics/student');
export const getDetailedResult = (resultId) => API.get(`/analytics/student/result/${resultId}`);
export const getAdminDashboard = () => API.get('/analytics/admin/dashboard');

// Notifications
export const getNotifications = () => API.get('/notifications');
export const getUnreadCount = () => API.get('/notifications/unread-count');
export const markAsRead = (id) => API.put(`/notifications/${id}/read`);
export const markAllAsRead = () => API.put('/notifications/read-all');

export default API;
