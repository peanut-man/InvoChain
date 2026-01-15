const mongoose = require('mongoose');

const invoiceSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        buyerGstin: {
            type: String,
            required: [true, 'Please add buyer GSTIN'],
        },
        buyerDetails: {
            businessName: String,
            address: {
                street: String,
                city: String,
                state: String,
                pincode: String,
            },
            email: String,
            phone: String,
        },
        items: [
            {
                inventoryItem: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Inventory',
                },
                description: { type: String, required: true },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
            },
        ],
        status: {
            type: String,
            enum: ['Draft', 'Created', 'Accepted', 'Rejected', 'Paid', 'Unpaid'],
            default: 'Created', // Changed default to Created as Draft implies not sent yet
        },
        paymentStatus: {
            type: String,
            enum: ['Pending', 'Paid', 'Verified'],
            default: 'Pending',
        },
        dueDate: {
            type: Date,
            required: [true, 'Please add a due date'],
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Invoice', invoiceSchema);
