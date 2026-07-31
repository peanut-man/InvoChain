const test = require('node:test');
const { assert, restore } = require('./testUtils');
const authService = require('../services/authService');
const userService = require('../services/userService');
const tokenService = require('../services/tokenService');

test('authService.registerUser creates a sanitized user and token', async () => {
    const originalFindUserByEmail = userService.findUserByEmail;
    const originalFindUserByGstin = userService.findUserByGstin;
    const originalCreateUser = userService.createUser;
    const originalCreateAuthToken = tokenService.createAuthToken;

    try {
        userService.findUserByEmail = async () => null;
        userService.findUserByGstin = async () => null;
        userService.createUser = async (payload) => ({
            _id: 'user-1',
            ...payload,
        });
        tokenService.createAuthToken = () => 'token-123';

        const result = await authService.registerUser({
            name: 'Jane Doe',
            email: 'jane@example.com',
            password: 'secret123',
            businessName: 'Jane Traders',
            gstin: '27ABCDE1234F1Z5',
            phone: '9999999999',
            address: { street: 'Main', city: 'Pune', state: 'MH', pincode: '411001' },
        });

        assert.deepEqual(result, {
            user: {
                _id: 'user-1',
                name: 'Jane Doe',
                email: 'jane@example.com',
                businessName: 'Jane Traders',
                gstin: '27ABCDE1234F1Z5',
            },
            token: 'token-123',
        });
    } finally {
        restore(userService, 'findUserByEmail', originalFindUserByEmail);
        restore(userService, 'findUserByGstin', originalFindUserByGstin);
        restore(userService, 'createUser', originalCreateUser);
        restore(tokenService, 'createAuthToken', originalCreateAuthToken);
    }
});

test('authService.loginUser rejects invalid credentials', async () => {
    const originalFindUserByEmail = userService.findUserByEmail;

    try {
        userService.findUserByEmail = async () => ({
            matchPassword: async () => false,
        });

        await assert.rejects(
            () => authService.loginUser({ email: 'jane@example.com', password: 'bad-pass' }),
            (error) => error.message === 'Invalid credentials'
        );
    } finally {
        restore(userService, 'findUserByEmail', originalFindUserByEmail);
    }
});
