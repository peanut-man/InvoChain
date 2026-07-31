const createAuthToken = (userId) => {
    return require('jsonwebtoken').sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const getAuthCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
});

const setAuthCookie = (res, token) => {
    res.cookie('jwt', token, getAuthCookieOptions());
};

const clearAuthCookie = (res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
};

module.exports = {
    createAuthToken,
    setAuthCookie,
    clearAuthCookie,
};