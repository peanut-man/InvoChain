const test = require('node:test');
const { assert, restore } = require('./testUtils');
const inventoryService = require('../services/inventoryService');
const Inventory = require('../models/Inventory');

test('inventoryService.addItem creates a valid inventory document', async () => {
    const originalCreate = Inventory.create;

    try {
        let createdPayload = null;
        Inventory.create = async (payload) => {
            createdPayload = payload;
            return { _id: 'item-1', ...payload };
        };

        const item = await inventoryService.addItem('user-1', {
            name: 'Paper',
            description: 'A4 paper pack',
            price: '150',
            quantity: '3',
        });

        assert.deepEqual(createdPayload, {
            user: 'user-1',
            name: 'Paper',
            description: 'A4 paper pack',
            price: '150',
            quantity: '3',
        });
        assert.equal(item._id, 'item-1');
    } finally {
        restore(Inventory, 'create', originalCreate);
    }
});

test('inventoryService.deleteItem rejects non-owners', async () => {
    const originalFindById = Inventory.findById;

    try {
        Inventory.findById = async () => ({
            user: { toString: () => 'owner-1' },
        });

        await assert.rejects(
            () => inventoryService.deleteItem('user-2', 'item-1'),
            (error) => error.message === 'User not authorized'
        );
    } finally {
        restore(Inventory, 'findById', originalFindById);
    }
});

test('inventoryService.updateItem strips unknown fields before update', async () => {
    const originalFindById = Inventory.findById;
    const originalFindByIdAndUpdate = Inventory.findByIdAndUpdate;

    try {
        Inventory.findById = async () => ({
            user: { toString: () => 'owner-1' },
        });

        let updatePayload = null;
        Inventory.findByIdAndUpdate = async (itemId, payload) => {
            updatePayload = { itemId, payload };
            return { _id: itemId, ...payload };
        };

        const result = await inventoryService.updateItem('owner-1', 'item-1', {
            name: 'Updated Paper',
            description: 'Updated description',
            price: 200,
            quantity: 5,
            user: 'tampered-user',
            reserved: 999,
            status: 'Hacked',
        });

        assert.deepEqual(updatePayload, {
            itemId: 'item-1',
            payload: {
                name: 'Updated Paper',
                description: 'Updated description',
                price: 200,
                quantity: 5,
            },
        });
        assert.equal(result._id, 'item-1');
        assert.equal(result.user, undefined);
    } finally {
        restore(Inventory, 'findById', originalFindById);
        restore(Inventory, 'findByIdAndUpdate', originalFindByIdAndUpdate);
    }
});
