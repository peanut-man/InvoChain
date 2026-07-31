const tokenService = require('./tokenService');
const userService = require('./userService');

const createServiceError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const registerUser = async (userData) => {
    const { name, email, password, businessName, gstin, phone, address } = userData;

    if (!name || !email || !password || !businessName || !gstin || !address) {
        throw createServiceError('Please add all required fields');
    }

    const userExists = await userService.findUserByEmail(email);
    if (userExists) {
        throw createServiceError('User already exists');
    }

    const gstinExists = await userService.findUserByGstin(gstin);
    if (gstinExists) {
        throw createServiceError('GSTIN already registered');
    }

    const user = await userService.createUser({
        name,
        email,
        password,
        businessName,
        gstin,
        phone,
        address,
    });

    return {
        user: userService.sanitizeUser(user),
        token: tokenService.createAuthToken(user._id),
    };
};

const loginUser = async (credentials) => {
    const { email, password } = credentials;

    if (!email || !password) {
        throw createServiceError('Please add all required fields');
    }

    const user = await userService.findUserByEmail(email);

    if (!user || !(await user.matchPassword(password))) {
        throw createServiceError('Invalid credentials');
    }

    return {
        user: userService.sanitizeUser(user),
        token: tokenService.createAuthToken(user._id),
    };
};

const getCurrentUser = (user) => userService.sanitizeUser(user);

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
};