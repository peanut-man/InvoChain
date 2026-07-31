const asyncHandler = require('express-async-handler');
const invoiceService = require('../services/invoiceService');

// @desc    Get invoices
// @route   GET /api/invoices
// @access  Private
const getInvoices = asyncHandler(async (req, res) => {
    const invoices = await invoiceService.getInvoicesForUser(req.user.id);
    res.status(200).json(invoices);
});

// @desc    Get invoice summary
// @route   GET /api/invoices/summary
// @access  Private
const getInvoiceSummary = asyncHandler(async (req, res) => {
    const summary = await invoiceService.getInvoiceSummaryForUser(req.user.id);
    res.status(200).json(summary);
});

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoice = asyncHandler(async (req, res) => {
    const invoice = await invoiceService.getInvoiceForUser(req.params.id, req.user.id);
    res.status(200).json(invoice);
});

// @desc    Get buyer details by GSTIN
// @route   POST /api/invoices/gstin
// @access  Private
const getBuyerByGstin = asyncHandler(async (req, res) => {
    const buyer = await invoiceService.getBuyerByGstin(req.body.gstin);
    res.status(200).json(buyer);
});

// @desc    Create invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = asyncHandler(async (req, res) => {
    const invoice = await invoiceService.createInvoice({
        sellerId: req.user.id,
        buyerGstin: req.body.buyerGstin,
        items: req.body.items,
        dueDate: req.body.dueDate,
    });

    res.status(200).json(invoice);
});

// @desc    Update invoice status (Accept/Reject/Pay)
// @route   PUT /api/invoices/:id/status
// @access  Private
const updateInvoiceStatus = asyncHandler(async (req, res) => {
    const invoice = await invoiceService.updateInvoiceStatus({
        invoiceId: req.params.id,
        userId: req.user.id,
        status: req.body.status,
        paymentStatus: req.body.paymentStatus,
    });

    res.status(200).json(invoice);
});

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private
const deleteInvoice = asyncHandler(async (req, res) => {
    const result = await invoiceService.deleteInvoice({
        invoiceId: req.params.id,
        userId: req.user.id,
    });

    res.status(200).json(result);
});

module.exports = {
    getInvoices,
    getInvoiceSummary,
    getInvoice,
    getBuyerByGstin,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
};
