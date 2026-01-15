const Invoice = require('../models/Invoice');
const User = require('../models/User');
const Inventory = require('../models/Inventory.js');

// @desc    Get invoices
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res) => {
    // Fetch invoices where user is either the seller (user) or the buyer
    const invoices = await Invoice.find({
        $or: [{ user: req.user.id }, { buyer: req.user.id }]
    })
        .populate('user', 'name businessName email')
        .populate('buyer', 'name businessName email')
        .sort({ createdAt: -1 });
    res.status(200).json(invoices);
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Private
const getInvoice = async (req, res) => {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check for user (Authorised if Seller or Buyer)
    if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
    }

    if (invoice.user.toString() !== req.user.id && invoice.buyer?.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    res.status(200).json(invoice);
};

// @desc    Get buyer details by GSTIN
// @route   POST /api/invoices/gstin
// @access  Private
const getBuyerByGstin = async (req, res) => {
    const { gstin } = req.body;

    if (!gstin) {
        return res.status(400).json({ message: 'Please provide a GSTIN' });
    }

    const buyer = await User.findOne({ gstin }).select('businessName email phone address');

    if (!buyer) {
        return res.status(404).json({ message: 'Buyer not found with this GSTIN' });
    }

    res.status(200).json(buyer);
};

// @desc    Create invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = async (req, res) => {
    const { buyerGstin, items, dueDate } = req.body;

    if (!buyerGstin || !items || !dueDate) {
        return res.status(400).json({ message: 'Please add all required fields' });
    }

    // Lookup buyer details from GSTIN
    const buyer = await User.findOne({ gstin: buyerGstin });

    if (!buyer) {
        return res.status(404).json({ message: 'Buyer with this GSTIN not registered' });
    }

    // Process items and Update Inventory (Reserve Stock)
    const formattedItems = [];
    for (const item of items) {
        const qty = Number(item.quantity);

        // If linked to inventory, reserve stock
        if (item.inventoryItem) {
            const inventoryItem = await Inventory.findById(item.inventoryItem);

            // Check if item belongs to seller
            if (inventoryItem && inventoryItem.user.toString() === req.user.id) {
                if (inventoryItem.quantity < qty) {
                    return res.status(400).json({ message: `Insufficient stock for ${inventoryItem.name}` });
                }

                // Deduct from Available, Add to Reserved
                inventoryItem.quantity -= qty;
                inventoryItem.reserved += qty;
                await inventoryItem.save();
            }
        }

        formattedItems.push({
            inventoryItem: item.inventoryItem || null,
            description: item.description,
            quantity: qty,
            price: Number(item.price),
        });
    }

    const invoice = await Invoice.create({
        user: req.user.id,
        buyer: buyer._id, // Link Buyer ID
        buyerGstin,
        buyerDetails: {
            businessName: buyer.businessName,
            email: buyer.email,
            phone: buyer.phone,
            address: buyer.address,
        },
        items: formattedItems,
        status: 'Created',
        dueDate,
    });

    res.status(200).json(invoice);
};

// @desc    Update invoice status (Accept/Reject/Pay)
// @route   PUT /api/invoices/:id/status
// @access  Private
const updateInvoiceStatus = async (req, res) => {
    const { status, paymentStatus } = req.body; // status: 'Accepted' | 'Rejected', paymentStatus: 'Paid' | 'Verified'
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
    }

    const isBuyer = invoice.buyer?.toString() === req.user.id;
    const isSeller = invoice.user.toString() === req.user.id;

    if (!isBuyer && !isSeller) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    // Workflow Logic

    // 1. Buyer Accepts Invoice
    if (status === 'Accepted' && isBuyer) {
        if (invoice.status !== 'Created') {
            return res.status(400).json({ message: 'Invoice already processed' });
        }

        invoice.status = 'Accepted';

        // Move Stock: Seller Reserved -> Deduct permanently. Add to Buyer Inventory.
        for (const item of invoice.items) {
            if (item.inventoryItem) {
                const sellerItem = await Inventory.findById(item.inventoryItem);
                if (sellerItem) {
                    sellerItem.reserved -= item.quantity; // Remove reservation
                    // Ensure non-negative? Should be fine if logic is correct.
                    if (sellerItem.reserved < 0) sellerItem.reserved = 0;
                    await sellerItem.save();
                }
            }

            // Add to Buyer's Inventory
            // Simple logic: Create new item for buyer
            await Inventory.create({
                user: req.user.id, // Buyer
                name: item.description,
                description: `Purchased from ${invoice.buyerDetails.businessName || 'Seller'}`,
                price: item.price,
                quantity: item.quantity,
            });
        }
    }

    // 2. Buyer Rejects Invoice
    else if (status === 'Rejected' && isBuyer) {
        if (invoice.status !== 'Created') {
            return res.status(400).json({ message: 'Invoice already processed' });
        }

        invoice.status = 'Rejected';

        // Restore Stock: Seller Reserved -> Seller Available
        for (const item of invoice.items) {
            if (item.inventoryItem) {
                const sellerItem = await Inventory.findById(item.inventoryItem);
                if (sellerItem) {
                    sellerItem.reserved -= item.quantity;
                    sellerItem.quantity += item.quantity; // Restore to valid stock
                    if (sellerItem.reserved < 0) sellerItem.reserved = 0;
                    await sellerItem.save();
                }
            }
        }
    }

    // 3. Buyer Marks as Paid
    else if (paymentStatus === 'Paid' && isBuyer) {
        invoice.paymentStatus = 'Paid';
        // Status remains Accepted, generic status could update to 'Paid' only after verification?
        // User requirements say "Payment status should update... Corresponding financial totals updated".
        // Let's keep invoice.status as Accepted for now, or maybe 'Paid' is a status?
        // Schema has 'Paid' in status enum. Let's start with just paymentStatus.
    }

    // 4. Seller Verifies Payment
    else if (paymentStatus === 'Verified' && isSeller) {
        if (invoice.paymentStatus !== 'Paid') {
            return res.status(400).json({ message: 'Buyer hasn\'t marked as paid yet' });
        }
        invoice.paymentStatus = 'Verified';
        invoice.status = 'Paid'; // Final lifecycle status
    }

    else {
        // Fallback for other updates if needed, or specific error
        // If just updating generic fields, use updateInvoice. This is for Status.
        // If valid transition not found:
        // return res.status(400).json({ message: 'Invalid status transition' });
    }

    await invoice.save();
    res.status(200).json(invoice);
};

// @desc    Update invoice (General)
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = async (req, res) => {
    // Keeping existing generic update for Drafts etc if needed.
    // For now, strict on status updates via above controller.
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (invoice.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

    const updatedInvoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedInvoice);
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private
const deleteInvoice = async (req, res) => {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check for user
    if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
    }

    // Make sure the logged in user matches the invoice user
    if (invoice.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'User not authorized' });
    }

    // If deleting a Created invoice, we must restore stock!
    if (invoice.status === 'Created') {
        for (const item of invoice.items) {
            if (item.inventoryItem) {
                const sellerItem = await Inventory.findById(item.inventoryItem);
                if (sellerItem) {
                    sellerItem.reserved -= item.quantity;
                    sellerItem.quantity += item.quantity;
                    if (sellerItem.reserved < 0) sellerItem.reserved = 0;
                    await sellerItem.save();
                }
            }
        }
    }

    await invoice.deleteOne();
    res.status(200).json({ id: req.params.id });
};

module.exports = {
    getInvoices,
    getInvoice,
    getBuyerByGstin,
    createInvoice,
    updateInvoice,
    updateInvoiceStatus,
    deleteInvoice,
};
