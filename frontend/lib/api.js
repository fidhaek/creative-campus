import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Don't redirect here, let components handle it
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/token/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getCurrentUser: () => api.get('/auth/me/'),
};

export const postsAPI = {
  getPosts: (page = 1, type = '') => {
    const params = new URLSearchParams();
    if (page) params.append('page', page);
    if (type) params.append('type', type);
    return api.get(`/posts/?${params.toString()}`);
  },
  getPost: (id) => api.get(`/posts/${id}/`),
  createPost: (postData) => api.post('/posts/', postData),
  updatePost: (id, postData) => api.put(`/posts/${id}/`, postData),
  deletePost: (id) => api.delete(`/posts/${id}/`),
  likePost: (id) => api.post(`/posts/${id}/like/`),
  getMyPosts: () => api.get('/posts/my_posts/'),
};

export const commentsAPI = {
  getComments: (postId) => api.get(`/comments/?post=${postId}`),
  createComment: (commentData) => api.post('/comments/', commentData),
  updateComment: (id, commentData) => api.put(`/comments/${id}/`, commentData),
  deleteComment: (id) => api.delete(`/comments/${id}/`),
};

export const usersAPI = {
  getUsers: () => api.get('/users/'),
  getCurrentUser: () => api.get('/users/me/'),
  updateProfile: (profileData) => api.put('/profiles/my_profile/', profileData),
  getMyProfile: () => api.get('/profiles/my_profile/'),
};

export const categoriesAPI = {
  getCategories: () => api.get('/categories/'),
};

// Helper function to check if user is authenticated
export const checkAuth = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    // Verify token is valid
    await authAPI.getCurrentUser();
    return true;
  } catch (error) {
    localStorage.removeItem('token');
    return false;
  }
};

// Helper to get token
export const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

export default api;