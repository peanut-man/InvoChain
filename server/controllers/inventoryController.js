const asyncHandler = require('express-async-handler');
const inventoryService = require('../services/inventoryService');

// @desc    Get user inventory
// @route   GET /api/inventory
// @access  Private
const getInventory = asyncHandler(async (req, res) => {
    const items = await inventoryService.getInventoryForUser(req.user.id);
    res.status(200).json(items);
});

// @desc    Add new inventory item
// @route   POST /api/inventory
// @access  Private
const addItem = asyncHandler(async (req, res) => {
    const item = await inventoryService.addItem(req.user.id, req.body);

    res.status(201).json(item);
});

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private
const updateItem = asyncHandler(async (req, res) => {
    const updatedItem = await inventoryService.updateItem(req.user.id, req.params.id, req.body);

    res.status(200).json(updatedItem);
});

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private
const deleteItem = asyncHandler(async (req, res) => {
    const result = await inventoryService.deleteItem(req.user.id, req.params.id);

    res.status(200).json(result);
});

module.exports = {
    getInventory,
    addItem,
    updateItem,
    deleteItem,
};
