const { body, param } = require('express-validator');
const validateRequest = require('../middleware/validationMiddleware');

const addItemValidators = [
    body('name', 'Item name is required').trim().notEmpty(),
    body('description').optional().isString(),
    body('price', 'Please add a valid price').isFloat({ min: 0 }),
    body('quantity', 'Please add a valid quantity').isInt({ min: 0 }),
    validateRequest,
];

const updateItemValidators = [
    param('id', 'Invalid inventory item id').isMongoId(),
    body('name').optional().isString().trim().notEmpty(),
    body('description').optional().isString(),
    body('price').optional().isFloat({ min: 0 }),
    body('quantity').optional().isInt({ min: 0 }),
    validateRequest,
];

const inventoryIdParamValidator = [
    param('id', 'Invalid inventory item id').isMongoId(),
    validateRequest,
];

module.exports = {
    addItemValidators,
    updateItemValidators,
    inventoryIdParamValidator,
};