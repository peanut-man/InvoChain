const asyncHandler = require('express-async-handler');
const authService = require('../services/authService');
const tokenService = require('../services/tokenService');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { user, token } = await authService.registerUser(req.body);

    tokenService.setAuthCookie(res, token);

    res.status(201).json(user);
});

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { user, token } = await authService.loginUser(req.body);

    tokenService.setAuthCookie(res, token);

    res.json(user);
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
    tokenService.clearAuthCookie(res);
    res.status(200).json({ message: 'Logged out successfully' });
});

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
    res.status(200).json(authService.getCurrentUser(req.user));
});

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
};
