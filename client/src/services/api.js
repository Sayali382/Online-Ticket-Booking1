import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-storage');
    if (token) {
      try {
        const parsedToken = JSON.parse(token);
        if (parsedToken.state?.token) {
          config.headers.Authorization = `Bearer ${parsedToken.state.token}`;
        }
      } catch (error) {
        console.error('Error parsing token:', error);
      }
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
      // Clear auth data on unauthorized
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Movies API
export const moviesAPI = {
  getAll: (params = '') => api.get(`/movies${params}`),
  getById: (id) => api.get(`/movies/${id}`),
};

// Events API
export const eventsAPI = {
  getAll: (params = '') => api.get(`/events${params}`),
  getById: (id) => api.get(`/events/${id}`),
};

// Showtimes API
export const showtimesAPI = {
  getByMovie: (movieId) => api.get(`/showtimes?movieId=${movieId}`),
  getByEvent: (eventId) => api.get(`/showtimes?eventId=${eventId}`),
  getById: (id) => api.get(`/showtimes/${id}`),
};

// Bookings API
export const bookingsAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  getUserBookings: () => api.get('/bookings/user'),
  getById: (id) => api.get(`/bookings/${id}`),
};

// Venues API
export const venuesAPI = {
  getAll: () => api.get('/venues'),
  getById: (id) => api.get(`/venues/${id}`),
};

// Reviews API
export const reviewsAPI = {
  getByMovie: (movieId) => api.get(`/reviews?movieId=${movieId}`),
  getByEvent: (eventId) => api.get(`/reviews?eventId=${eventId}`),
  create: (reviewData) => api.post('/reviews', reviewData),
  update: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  delete: (id) => api.delete(`/reviews/${id}`),
};

// Wishlist API
export const wishlistAPI = {
  getAll: () => api.get('/wishlist'),
  add: (itemData) => api.post('/wishlist', itemData),
  remove: (id) => api.delete(`/wishlist/${id}`),
  check: (movieId, eventId) => api.get(`/wishlist/check?${movieId ? `movieId=${movieId}` : `eventId=${eventId}`}`),
};

export default api;

