const express = require('express');
const router = express.Router();
const {
    getInvoices,
    getInvoice,
    getBuyerByGstin,
    createInvoice,
    updateInvoice,
    updateInvoiceStatus,
    deleteInvoice,
} = require('../controllers/invoiceController');

const { protect } = require('../middleware/authMiddleware');

router.post('/gstin', protect, getBuyerByGstin);
router.route('/').get(protect, getInvoices).post(protect, createInvoice);
router.route('/:id').get(protect, getInvoice).delete(protect, deleteInvoice).put(protect, updateInvoice);
router.route('/:id/status').put(protect, updateInvoiceStatus);

module.exports = router;
