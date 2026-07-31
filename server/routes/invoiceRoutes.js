const express = require('express');
const router = express.Router();
const {
    getInvoices,
    getInvoiceSummary,
    getInvoice,
    getBuyerByGstin,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
} = require('../controllers/invoiceController');

const { protect } = require('../middleware/authMiddleware');
const {
    gstinValidator,
    createInvoiceValidators,
    updateInvoiceValidators,
    updateInvoiceStatusValidators,
    invoiceIdParamValidator,
} = require('../validators/invoiceValidators');

router.post('/gstin', protect, gstinValidator, getBuyerByGstin);
router.get('/summary', protect, getInvoiceSummary);
router.route('/').get(protect, getInvoices).post(protect, createInvoiceValidators, createInvoice);
router.route('/:id').get(protect, invoiceIdParamValidator, getInvoice).delete(protect, invoiceIdParamValidator, deleteInvoice);
router.route('/:id/status').put(protect, updateInvoiceStatusValidators, updateInvoiceStatus);

module.exports = router;
