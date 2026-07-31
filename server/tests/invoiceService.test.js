const test = require('node:test');
const { assert, restore } = require('./testUtils');
const invoiceService = require('../services/invoiceService');
const userService = require('../services/userService');
const stockService = require('../services/stockService');
const Invoice = require('../models/Invoice');

test('invoiceService.createInvoice reserves stock and creates invoice', async () => {
    const originalFindUserByGstin = userService.findUserByGstin;
    const originalReserve = stockService.reserveInventoryForInvoice;
    const originalCreate = Invoice.create;

    try {
        userService.findUserByGstin = async () => ({
            _id: 'buyer-1',
            businessName: 'Buyer Co',
            email: 'buyer@example.com',
            phone: '8888888888',
            address: { street: 'Buyer St', city: 'Delhi', state: 'DL', pincode: '110001' },
        });
        let reservedArgs = null;
        stockService.reserveInventoryForInvoice = async (sellerId, items) => {
            reservedArgs = { sellerId, items };
        };
        Invoice.create = async (payload) => ({ _id: 'invoice-1', ...payload });

        const invoice = await invoiceService.createInvoice({
            sellerId: 'seller-1',
            buyerGstin: '27ABCDE1234F1Z5',
            items: [{ description: 'Widget', quantity: '2', price: '10', inventoryItem: '507f1f77bcf86cd799439011' }],
            dueDate: '2026-09-01',
        });

        assert.deepEqual(reservedArgs, {
            sellerId: 'seller-1',
            items: [{ description: 'Widget', quantity: '2', price: '10', inventoryItem: '507f1f77bcf86cd799439011' }],
        });
        assert.equal(invoice.user, 'seller-1');
        assert.equal(invoice.buyer, 'buyer-1');
        assert.equal(invoice.status, 'Created');
        assert.equal(invoice.items[0].quantity, 2);
        assert.equal(invoice.items[0].price, 10);
    } finally {
        restore(userService, 'findUserByGstin', originalFindUserByGstin);
        restore(stockService, 'reserveInventoryForInvoice', originalReserve);
        restore(Invoice, 'create', originalCreate);
    }
});

test('invoiceService.updateInvoiceStatus accepts an invoice for the buyer', async () => {
    const originalFindById = Invoice.findById;
    const originalRelease = stockService.releaseReservedStockOnAccept;

    try {
        const invoice = {
            _id: 'invoice-1',
            buyer: { toString: () => 'buyer-1' },
            user: { toString: () => 'seller-1' },
            status: 'Created',
            paymentStatus: 'Pending',
            items: [{ inventoryItem: '507f1f77bcf86cd799439011', quantity: 2, description: 'Widget', price: 10 }],
            save: async function () {
                return this;
            },
        };

        Invoice.findById = async () => invoice;
        originalRelease;
        stockService.releaseReservedStockOnAccept = async () => {};

        const updated = await invoiceService.updateInvoiceStatus({
            invoiceId: 'invoice-1',
            userId: 'buyer-1',
            status: 'Accepted',
        });

        assert.equal(updated.status, 'Accepted');
        assert.equal(updated.paymentStatus, 'Pending');
    } finally {
        restore(Invoice, 'findById', originalFindById);
        restore(stockService, 'releaseReservedStockOnAccept', originalRelease);
    }
});

test('invoiceService.deleteInvoice restores stock for created invoices', async () => {
    const originalFindById = Invoice.findById;
    const originalRestore = stockService.restoreReservedStock;

    try {
        const invoice = {
            _id: 'invoice-1',
            user: { toString: () => 'seller-1' },
            status: 'Created',
            deleteOneCalled: false,
            deleteOne: async function () {
                this.deleteOneCalled = true;
            },
        };

        Invoice.findById = async () => invoice;
        let restored = false;
        stockService.restoreReservedStock = async () => {
            restored = true;
        };

        const result = await invoiceService.deleteInvoice({ invoiceId: 'invoice-1', userId: 'seller-1' });

        assert.deepEqual(result, { id: 'invoice-1' });
        assert.equal(restored, true);
        assert.equal(invoice.deleteOneCalled, true);
    } finally {
        restore(Invoice, 'findById', originalFindById);
        restore(stockService, 'restoreReservedStock', originalRestore);
    }
});
