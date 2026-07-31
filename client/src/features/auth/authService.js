import api from '../../services/api';

// Register user
const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

// Login user
const login = async (userData) => {
    const response = await api.post('/auth/login', userData);
    return response.data;
};

const getCurrentUser = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};

// Logout user
const logout = async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('user'); // We might still keep user info in LS for simple state, but token is in cookie
};

const authService = {
    register,
    logout,
    login,
    getCurrentUser,
};

export default authService;
