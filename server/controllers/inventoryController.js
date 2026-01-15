const asyncHandler = require('express-async-handler');
const Inventory = require('../models/Inventory.js');

// @desc    Get user inventory
// @route   GET /api/inventory
// @access  Private
const getInventory = asyncHandler(async (req, res) => {
    const items = await Inventory.find({ user: req.user.id });
    res.status(200).json(items);
});

// @desc    Add new inventory item
// @route   POST /api/inventory
// @access  Private
const addItem = asyncHandler(async (req, res) => {
    const { name, description, price, quantity } = req.body;

    if (!name || !price || quantity === undefined) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const item = await Inventory.create({
        user: req.user.id,
        name,
        description,
        price,
        quantity,
    });

    res.status(201).json(item);
});

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private
const updateItem = asyncHandler(async (req, res) => {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error('Item not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the item user
    if (item.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedItem = await Inventory.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedItem);
});

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private
const deleteItem = asyncHandler(async (req, res) => {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error('Item not found');
    }

    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    if (item.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    await item.deleteOne();

    res.status(200).json({ id: req.params.id });
});

module.exports = {
    getInventory,
    addItem,
    updateItem,
    deleteItem,
};
