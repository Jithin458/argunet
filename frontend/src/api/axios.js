import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Normalize FastAPI Validation Errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.data?.detail && Array.isArray(error.response.data.detail)) {
            error.response.data.detail = error.response.data.detail
                .map(err => err.msg || 'Validation Error')
                .join(', ');
        }
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);
