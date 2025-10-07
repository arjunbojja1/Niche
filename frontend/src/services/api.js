import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance with enhanced configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
  refreshToken: () => api.post('/auth/refresh'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// Events API endpoints
export const eventsAPI = {
  getEvents: (params) => api.get('/events', { params }),
  getEvent: (id) => api.get(`/events/${id}`),
  createEvent: (eventData) => api.post('/events', eventData),
  updateEvent: (id, eventData) => api.put(`/events/${id}`, eventData),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  joinEvent: (id, rsvpData) => api.post(`/events/${id}/join`, rsvpData),
  leaveEvent: (id) => api.post(`/events/${id}/leave`),
  saveEvent: (id) => api.post(`/events/${id}/save`),
  unsaveEvent: (id) => api.delete(`/events/${id}/save`),
  getRecommendations: (params) => api.get('/events/recommendations', { params }),
  getEventAnalytics: (id) => api.get(`/events/${id}/analytics`),
  searchEvents: (query, filters) => api.post('/events/search', { query, filters }),
};

// Users API endpoints
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  uploadAvatar: (formData) => api.post('/users/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getUserEvents: () => api.get('/users/events'),
  removeSavedEvent: (eventId) => api.delete(`/users/saved/${eventId}`),
  getSimilarUsers: (params) => api.get('/users/similar', { params }),
  getUserAnalytics: () => api.get('/users/analytics'),
  followUser: (userId) => api.post(`/users/${userId}/follow`),
  unfollowUser: (userId) => api.delete(`/users/${userId}/follow`),
  blockUser: (userId) => api.post(`/users/${userId}/block`),
  reportUser: (userId, reason) => api.post(`/users/${userId}/report`, { reason }),
};

// Analytics API endpoints
export const analyticsAPI = {
  getGlobalAnalytics: () => api.get('/analytics/global'),
  getUserEngagement: (period) => api.get(`/analytics/engagement?period=${period}`),
  getCommunityInsights: () => api.get('/analytics/community'),
  getEventPerformance: (eventId) => api.get(`/analytics/events/${eventId}`),
  getNicheScoreDistribution: () => api.get('/analytics/niche-scores'),
  getLocationData: () => api.get('/analytics/locations'),
  exportData: (type, format) => api.get(`/analytics/export?type=${type}&format=${format}`, {
    responseType: 'blob'
  }),
};

// Categories and Tags API
export const categoriesAPI = {
  getAllCategories: () => api.get('/categories'),
  getCategoryStats: (category) => api.get(`/categories/${category}/stats`),
  getTrendingTags: () => api.get('/categories/trending-tags'),
  suggestCategories: (description) => api.post('/categories/suggest', { description }),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  updateSettings: (settings) => api.put('/notifications/settings', settings),
};

// Admin API (for future admin features)
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  getEvents: (params) => api.get('/admin/events', { params }),
  moderateEvent: (eventId, action) => api.post(`/admin/events/${eventId}/moderate`, { action }),
  banUser: (userId, reason) => api.post(`/admin/users/${userId}/ban`, { reason }),
  getReports: () => api.get('/admin/reports'),
  handleReport: (reportId, action) => api.post(`/admin/reports/${reportId}/handle`, { action }),
};

// Utility functions for API calls
export const apiUtils = {
  // Handle file uploads with progress
  uploadWithProgress: (endpoint, formData, onProgress) => {
    return api.post(endpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      },
    });
  },

  // Batch API calls
  batchRequests: async (requests) => {
    try {
      const responses = await Promise.allSettled(requests);
      return responses.map((response, index) => ({
        index,
        success: response.status === 'fulfilled',
        data: response.status === 'fulfilled' ? response.value.data : null,
        error: response.status === 'rejected' ? response.reason : null,
      }));
    } catch (error) {
      throw new Error('Batch request failed');
    }
  },

  // Retry failed requests
  retryRequest: async (requestFn, maxRetries = 3, delay = 1000) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  },
};

export default api;