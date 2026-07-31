const test = require('node:test');
const { assert, runValidatorChain } = require('./testUtils');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const { createInvoiceValidators } = require('../validators/invoiceValidators');
const { addItemValidators } = require('../validators/inventoryValidators');

test('register validators reject incomplete registration payloads', async () => {
    const req = {
        body: {
            name: 'Jane Doe',
            email: 'jane@example.com',
        },
    };

    const res = await runValidatorChain(registerValidators, req);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Password must be 6 or more characters');
    assert.equal(Array.isArray(res.body.errors), true);
});

test('login validators accept valid credentials', async () => {
    const req = {
        body: {
            email: 'jane@example.com',
            password: 'secret123',
        },
    };

    const res = await runValidatorChain(loginValidators, req);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body, undefined);
});

test('invoice validators accept a valid invoice payload', async () => {
    const req = {
        body: {
            buyerGstin: '27ABCDE1234F1Z5',
            dueDate: '2026-09-01',
            items: [
                {
                    description: 'Widget',
                    quantity: 2,
                    price: 10,
                    inventoryItem: '507f1f77bcf86cd799439011',
                },
            ],
        },
    };

    const res = await runValidatorChain(createInvoiceValidators, req);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body, undefined);
});

test('inventory validators reject invalid stock quantities', async () => {
    const req = {
        body: {
            name: 'Paper',
            description: 'A4 paper',
            price: 150,
            quantity: -1,
        },
    };

    const res = await runValidatorChain(addItemValidators, req);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Please add a valid quantity');
});