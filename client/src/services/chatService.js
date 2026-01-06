import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          throw new Error(data.message || 'Invalid request');
        case 401:
          throw new Error('Unauthorized access');
        case 403:
          throw new Error('Access forbidden');
        case 404:
          throw new Error('Resource not found');
        case 429:
          throw new Error('Too many requests. Please wait a moment.');
        case 500:
          throw new Error('Server error. Please try again later.');
        default:
          throw new Error(data.message || 'An unexpected error occurred');
      }
    } else if (error.request) {
      // Network error
      throw new Error('Network error. Please check your connection.');
    } else {
      // Other error
      throw new Error('An unexpected error occurred');
    }
  }
);

export const chatService = {
  /**
   * Start a new chat session
   */
  async startSession() {
    try {
      const response = await api.post('/chat/start');
      return response.data;
    } catch (error) {
      console.error('Start session error:', error);
      throw error;
    }
  },

  /**
   * Send a message to the chatbot
   */
  async sendMessage(sessionId, message) {
    try {
      const response = await api.post('/chat/message', {
        sessionId,
        message,
      });
      return response.data;
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  /**
   * Get conversation history
   */
  async getHistory(sessionId) {
    try {
      const response = await api.get(`/chat/history/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Get history error:', error);
      throw error;
    }
  },

  /**
   * Clear conversation history
   */
  async clearHistory(sessionId) {
    try {
      const response = await api.delete(`/chat/history/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Clear history error:', error);
      throw error;
    }
  },
};

export const wellnessService = {
  /**
   * Get wellness exercises
   */
  async getExercises() {
    try {
      const response = await api.get('/wellness/exercises');
      return response.data;
    } catch (error) {
      console.error('Get exercises error:', error);
      throw error;
    }
  },

  /**
   * Get mood check questions
   */
  async getMoodCheck() {
    try {
      const response = await api.get('/wellness/mood-check');
      return response.data;
    } catch (error) {
      console.error('Get mood check error:', error);
      throw error;
    }
  },

  /**
   * Submit mood check responses
   */
  async submitMoodCheck(sessionId, responses) {
    try {
      const response = await api.post('/wellness/mood-check', {
        sessionId,
        responses,
      });
      return response.data;
    } catch (error) {
      console.error('Submit mood check error:', error);
      throw error;
    }
  },

  /**
   * Get wellness tips
   */
  async getTips(category = 'general_wellness') {
    try {
      const response = await api.get('/wellness/tips', {
        params: { category },
      });
      return response.data;
    } catch (error) {
      console.error('Get tips error:', error);
      throw error;
    }
  },
};

export const crisisService = {
  /**
   * Get crisis resources
   */
  async getResources() {
    try {
      const response = await api.get('/crisis/resources');
      return response.data;
    } catch (error) {
      console.error('Get crisis resources error:', error);
      throw error;
    }
  },

  /**
   * Assess crisis level
   */
  async assessCrisis(sessionId, message, emotionalState) {
    try {
      const response = await api.post('/crisis/assess', {
        sessionId,
        message,
        emotionalState,
      });
      return response.data;
    } catch (error) {
      console.error('Crisis assessment error:', error);
      throw error;
    }
  },

  /**
   * Get safety plan template
   */
  async getSafetyPlan() {
    try {
      const response = await api.get('/crisis/safety-plan');
      return response.data;
    } catch (error) {
      console.error('Get safety plan error:', error);
      throw error;
    }
  },
};

export default api;
