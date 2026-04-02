import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const API_URL = 'http://localhost:9080/api/auth/';

const getUsername = () => {
    const token = getToken();
    if (!token) {
        return null;
    }
    try {
        const decodedToken = jwtDecode(token);
        return decodedToken.sub;
    } catch (error) {
        return null;
    }
};

const login = (username, password) => {
    return axios.post(API_URL + 'login', {
        username,
        password,
    });
};

const register = (username, password, role) => {
    return axios.post(API_URL + 'register', {
        username,
        password,
        role: role.toUpperCase()
    });
};

const saveToken = (token) => {
    localStorage.setItem('userToken', token);
};


const logout = () => {
    localStorage.removeItem('userToken');
};


const getToken = () => {
    return localStorage.getItem('userToken');
};


const isLoggedIn = () => {
    return getToken() !== null;
};

const getUserRole = () => {
    const token = getToken();
    if (!token) {
        return null;
    }

    try {
        const decodedToken = jwtDecode(token);
        return decodedToken.role;
    } catch (error) {
        console.error("Token invalid sau expirat:", error);
        logout();
        return null;
    }
};

const authService = {
    login,
    register,
    saveToken,
    logout,
    getToken,
    isLoggedIn,
    getUserRole,
    getUsername,
};

export default authService;