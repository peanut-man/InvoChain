const mongoose = require('mongoose');

const inventorySchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        name: {
            type: String,
            required: [true, 'Please add an item name'],
        },
        description: {
            type: String,
        },
        price: {
            type: Number,
            required: [true, 'Please add a price'],
        },
        quantity: {
            type: Number,
            required: [true, 'Please add a quantity'],
            default: 0,
        },
        reserved: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Inventory', inventorySchema);
