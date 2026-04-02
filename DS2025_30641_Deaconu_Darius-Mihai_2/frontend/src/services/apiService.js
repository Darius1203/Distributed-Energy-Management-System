import axios from 'axios';
import authService from './authService';

const API_URL = 'http://localhost:9080';

const apiClient = axios.create({
    baseURL: API_URL,
});

apiClient.interceptors.request.use(
    (config) => {
        const token = authService.getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            authService.logout();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

const apiService = {
    get: (path) => apiClient.get(path),
    post: (path, data) => apiClient.post(path, data),
    put: (path, data) => apiClient.put(path, data),
    delete: (path) => apiClient.delete(path),
};

export default apiService;