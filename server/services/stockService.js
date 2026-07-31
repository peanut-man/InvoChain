const mongoose = require('mongoose');
const Inventory = require('../models/Inventory');

const createServiceError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const buildInventoryQueryOptions = (session) => (session ? { session } : undefined);

const reserveInventoryForInvoice = async (sellerId, items, session = null) => {
    const inventoryUpdates = [];

    for (const item of items) {
        if (!item.inventoryItem) {
            continue;
        }

        const inventoryItem = await Inventory.findById(item.inventoryItem, null, buildInventoryQueryOptions(session));

        if (!inventoryItem || inventoryItem.user.toString() !== sellerId) {
            continue;
        }

        const quantity = Number(item.quantity);

        if (inventoryItem.quantity < quantity) {
            throw createServiceError(`Insufficient stock for ${inventoryItem.name}`);
        }

        inventoryItem.quantity -= quantity;
        inventoryItem.reserved += quantity;
        inventoryUpdates.push(inventoryItem.save(buildInventoryQueryOptions(session)));
    }

    await Promise.all(inventoryUpdates);
};

const releaseReservedStockOnAccept = async (invoice, session = null) => {
    const buyerId = invoice.buyer.toString();

    for (const item of invoice.items) {
        if (item.inventoryItem) {
            const sellerItem = await Inventory.findById(item.inventoryItem, null, buildInventoryQueryOptions(session));

            if (sellerItem) {
                sellerItem.reserved -= item.quantity;
                if (sellerItem.reserved < 0) {
                    sellerItem.reserved = 0;
                }
                await sellerItem.save(buildInventoryQueryOptions(session));
            }
        }

        await Inventory.create({
            user: buyerId,
            name: item.description,
            description: `Purchased from ${invoice.buyerDetails.businessName || 'Seller'}`,
            price: item.price,
            quantity: item.quantity,
        }, buildInventoryQueryOptions(session));
    }
};

const restoreReservedStock = async (invoice, session = null) => {
    for (const item of invoice.items) {
        if (!item.inventoryItem) {
            continue;
        }

        const sellerItem = await Inventory.findById(item.inventoryItem, null, buildInventoryQueryOptions(session));

        if (!sellerItem) {
            continue;
        }

        sellerItem.reserved -= item.quantity;
        sellerItem.quantity += item.quantity;

        if (sellerItem.reserved < 0) {
            sellerItem.reserved = 0;
        }

        await sellerItem.save(buildInventoryQueryOptions(session));
    }
};

module.exports = {
    reserveInventoryForInvoice,
    releaseReservedStockOnAccept,
    restoreReservedStock,
};