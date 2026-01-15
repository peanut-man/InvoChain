const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const validateRegistration = [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    check('businessName', 'Business Name is required').not().isEmpty(),
    check('gstin', 'GSTIN is required').not().isEmpty(),
    check('phone', 'Phone number is required').not().isEmpty(),
];

router.post('/register', validateRegistration, registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getMe);

module.exports = router;
