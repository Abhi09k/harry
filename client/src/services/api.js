import axios from 'axios';

// Get the API URL from environment or use default
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log('🔧 API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`🚀 ${config.method.toUpperCase()} ${config.url}`, config.data);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response:', response.status);
    return response;
  },
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('❌ Error response:', error.response.status, error.response.data);
      
      // Handle 401 Unauthorized - token expired
      if (error.response.status === 401) {
        // Clear token and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('❌ No response received:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('❌ Request error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// API Service functions
export const symptomAPI = {
  analyze: (data) => api.post('/symptom-checker', data)
};

export const chatAPI = {
  sendMessage: (message, sessionId) => {
    const data = { message };
    if (sessionId) data.sessionId = sessionId;
    return api.post('/chat', data);
  },
  getHistory: (sessionId) => api.get(`/chat/history/${sessionId}`)
};

export const reportAPI = {
  upload: (file, reportType) => {
    const formData = new FormData();
    formData.append('report', file);
    if (reportType) formData.append('reportType', reportType);
    return api.post('/report-analyzer', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export const medicineAPI = {
  search: (name) => api.get(`/medicine/${encodeURIComponent(name)}`),
  getSuggestions: (query) => api.get(`/medicine/search/${encodeURIComponent(query)}`)
};

export const imageAPI = {
  analyze: (image, description) => {
    const formData = new FormData();
    formData.append('image', image);
    if (description) formData.append('description', description);
    return api.post('/image-diagnosis', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export const healthAPI = {
  getStatus: () => api.get('/health')
};

// Test connection function
export const testConnection = async () => {
  try {
    const response = await axios.get('http://localhost:5000/health', { timeout: 3000 });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export default api;