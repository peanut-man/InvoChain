const { body } = require('express-validator');
const validateRequest = require('../middleware/validationMiddleware');

const registerValidators = [
    body('name', 'Name is required').trim().notEmpty(),
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    body('businessName', 'Business Name is required').trim().notEmpty(),
    body('gstin', 'GSTIN is required').trim().notEmpty(),
    body('phone', 'Phone number is required').trim().notEmpty(),
    body('address', 'Address is required').isObject(),
    body('address.street', 'Street address is required').trim().notEmpty(),
    body('address.city', 'City is required').trim().notEmpty(),
    body('address.state', 'State is required').trim().notEmpty(),
    body('address.pincode', 'Pincode is required').trim().notEmpty(),
    validateRequest,
];

const loginValidators = [
    body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    body('password', 'Password is required').notEmpty(),
    validateRequest,
];

module.exports = {
    registerValidators,
    loginValidators,
};