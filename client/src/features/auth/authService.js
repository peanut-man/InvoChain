import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth/';

// Configure axios to send cookies with every request
axios.defaults.withCredentials = true;

// Register user
const register = async (userData) => {
    const response = await axios.post(API_URL + 'register', userData);
    return response.data;
};

// Login user
const login = async (userData) => {
    const response = await axios.post(API_URL + 'login', userData);
    return response.data;
};

// Logout user
const logout = async () => {
    await axios.post(API_URL + 'logout');
    localStorage.removeItem('user'); // We might still keep user info in LS for simple state, but token is in cookie
};

const authService = {
    register,
    logout,
    login,
};

export default authService;
