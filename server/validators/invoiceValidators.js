const { body, param } = require('express-validator');
const validateRequest = require('../middleware/validationMiddleware');

const gstinValidator = [
    body('gstin', 'GSTIN is required').trim().notEmpty(),
    validateRequest,
];

const invoiceItemValidator = body('items')
    .isArray({ min: 1 })
    .withMessage('At least one invoice item is required');

const createInvoiceValidators = [
    body('buyerGstin', 'Buyer GSTIN is required').trim().notEmpty(),
    body('dueDate', 'Due date is required').isISO8601().toDate(),
    invoiceItemValidator,
    body('items.*.description', 'Item description is required').trim().notEmpty(),
    body('items.*.quantity', 'Item quantity must be a positive number').isFloat({ gt: 0 }),
    body('items.*.price', 'Item price must be a non-negative number').isFloat({ min: 0 }),
    body('items.*.inventoryItem').optional({ nullable: true, checkFalsy: true }).isMongoId(),
    validateRequest,
];

const updateInvoiceStatusValidators = [
    param('id', 'Invalid invoice id').isMongoId(),
    body('status').optional().isIn(['Accepted', 'Rejected']),
    body('paymentStatus').optional().isIn(['Paid', 'Verified']),
    validateRequest,
];

const invoiceIdParamValidator = [
    param('id', 'Invalid invoice id').isMongoId(),
    validateRequest,
];

module.exports = {
    gstinValidator,
    createInvoiceValidators,
    updateInvoiceStatusValidators,
    invoiceIdParamValidator,
};