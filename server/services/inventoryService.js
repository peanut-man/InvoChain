const Inventory = require('../models/Inventory');

const createServiceError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const pickUpdateFields = (updateData) => {
    const allowedFields = ['name', 'description', 'price', 'quantity'];
    return allowedFields.reduce((accumulator, field) => {
        if (updateData[field] !== undefined) {
            accumulator[field] = updateData[field];
        }
        return accumulator;
    }, {});
};

const getInventoryForUser = async (userId) => {
    return Inventory.find({ user: userId });
};

const addItem = async (userId, itemData) => {
    const { name, description, price, quantity } = itemData;

    if (!name || !price || quantity === undefined) {
        throw createServiceError('Please add all required fields');
    }

    return Inventory.create({
        user: userId,
        name,
        description,
        price,
        quantity,
    });
};

const updateItem = async (userId, itemId, updateData) => {
    const item = await Inventory.findById(itemId);

    if (!item) {
        throw createServiceError('Item not found', 404);
    }

    if (!userId) {
        throw createServiceError('User not found', 401);
    }

    if (item.user.toString() !== userId) {
        throw createServiceError('User not authorized', 401);
    }

    const safeUpdateData = pickUpdateFields(updateData);

    if (Object.keys(safeUpdateData).length === 0) {
        throw createServiceError('Please provide at least one valid field to update');
    }

    return Inventory.findByIdAndUpdate(itemId, safeUpdateData, {
        new: true,
    });
};

const deleteItem = async (userId, itemId) => {
    const item = await Inventory.findById(itemId);

    if (!item) {
        throw createServiceError('Item not found', 404);
    }

    if (!userId) {
        throw createServiceError('User not found', 401);
    }

    if (item.user.toString() !== userId) {
        throw createServiceError('User not authorized', 401);
    }

    await item.deleteOne();

    return { id: itemId };
};

module.exports = {
    getInventoryForUser,
    addItem,
    updateItem,
    deleteItem,
};