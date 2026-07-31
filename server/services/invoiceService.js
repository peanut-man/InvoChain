const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
const userService = require('./userService');
const stockService = require('./stockService');

const createServiceError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const runInTransaction = async (operation) => {
    if (mongoose.connection.readyState !== 1) {
        return operation(null);
    }

    const session = await mongoose.startSession();

    try {
        session.startTransaction();
        const result = await operation(session);
        await session.commitTransaction();
        return result;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

const getInvoicesForUser = async (userId) => {
    return Invoice.find({
        $or: [{ user: userId }, { buyer: userId }],
    })
        .populate('user', 'name businessName email')
        .populate('buyer', 'name businessName email')
        .sort({ createdAt: -1 });
};

const getInvoiceSummaryForUser = async (userId) => {
    const [summary] = await Invoice.aggregate([
        {
            $facet: {
                incoming: [
                    { $match: { buyer: new mongoose.Types.ObjectId(userId) } },
                    {
                        $project: {
                            status: 1,
                            paymentStatus: 1,
                            total: {
                                $reduce: {
                                    input: '$items',
                                    initialValue: 0,
                                    in: {
                                        $add: ['$$value', { $multiply: ['$$this.price', '$$this.quantity'] }],
                                    },
                                },
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            incomingInvoicesCount: { $sum: 1 },
                            newInvoicesCount: {
                                $sum: { $cond: [{ $eq: ['$status', 'Created'] }, 1, 0] },
                            },
                            amountPayable: {
                                $sum: {
                                    $cond: [
                                        { $and: [{ $eq: ['$status', 'Accepted'] }, { $eq: ['$paymentStatus', 'Pending'] }] },
                                        '$total',
                                        0,
                                    ],
                                },
                            },
                            totalAmountPaid: {
                                $sum: {
                                    $cond: [{ $in: ['$paymentStatus', ['Paid', 'Verified']] }, '$total', 0],
                                },
                            },
                            pendingCount: {
                                $sum: { $cond: [{ $eq: ['$status', 'Created'] }, 1, 0] },
                            },
                        },
                    },
                ],
                outgoing: [
                    { $match: { user: new mongoose.Types.ObjectId(userId) } },
                    {
                        $project: {
                            paymentStatus: 1,
                            status: 1,
                            total: {
                                $reduce: {
                                    input: '$items',
                                    initialValue: 0,
                                    in: {
                                        $add: ['$$value', { $multiply: ['$$this.price', '$$this.quantity'] }],
                                    },
                                },
                            },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            outgoingInvoicesCount: { $sum: 1 },
                            totalRevenue: {
                                $sum: { $cond: [{ $eq: ['$paymentStatus', 'Verified'] }, '$total', 0] },
                            },
                            pendingCount: {
                                $sum: { $cond: [{ $eq: ['$status', 'Created'] }, 1, 0] },
                            },
                        },
                    },
                ],
            },
        },
        {
            $project: {
                incoming: { $arrayElemAt: ['$incoming', 0] },
                outgoing: { $arrayElemAt: ['$outgoing', 0] },
            },
        },
    ]);

    return {
        incomingInvoicesCount: summary?.incoming?.incomingInvoicesCount || 0,
        outgoingInvoicesCount: summary?.outgoing?.outgoingInvoicesCount || 0,
        newInvoicesCount: summary?.incoming?.newInvoicesCount || 0,
        totalRevenue: summary?.outgoing?.totalRevenue || 0,
        amountPayable: summary?.incoming?.amountPayable || 0,
        totalAmountPaid: summary?.incoming?.totalAmountPaid || 0,
        pendingCount: (summary?.incoming?.pendingCount || 0) + (summary?.outgoing?.pendingCount || 0),
    };
};

const getInvoiceForUser = async (invoiceId, userId) => {
    const invoice = await Invoice.findById(invoiceId);

    if (!invoice) {
        throw createServiceError('Invoice not found', 404);
    }

    if (!userId) {
        throw createServiceError('User not found', 401);
    }

    if (invoice.user.toString() !== userId && invoice.buyer?.toString() !== userId) {
        throw createServiceError('User not authorized', 401);
    }

    return invoice;
};

const getBuyerByGstin = async (gstin) => {
    if (!gstin) {
        throw createServiceError('Please provide a GSTIN');
    }

    const buyer = await userService.findUserByGstin(gstin).select('businessName email phone address');

    if (!buyer) {
        throw createServiceError('Buyer not found with this GSTIN', 404);
    }

    return buyer;
};

const createInvoice = async ({ sellerId, buyerGstin, items, dueDate }) => {
    if (!buyerGstin || !items || !dueDate) {
        throw createServiceError('Please add all required fields');
    }

    return runInTransaction(async (session) => {
        const buyer = await userService.findUserByGstin(buyerGstin);

        if (!buyer) {
            throw createServiceError('Buyer with this GSTIN not registered', 404);
        }

        await stockService.reserveInventoryForInvoice(sellerId, items, session);

        const formattedItems = items.map((item) => ({
            inventoryItem: item.inventoryItem || null,
            description: item.description,
            quantity: Number(item.quantity),
            price: Number(item.price),
        }));

        return Invoice.create(
            {
                user: sellerId,
                buyer: buyer._id,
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
            },
            { session }
        );
    });
};

const updateInvoiceStatus = async ({ invoiceId, userId, status, paymentStatus }) => {
    return runInTransaction(async (session) => {
        const invoice = await Invoice.findById(invoiceId, null, { session });

        if (!invoice) {
            throw createServiceError('Invoice not found', 404);
        }

        const isBuyer = invoice.buyer?.toString() === userId;
        const isSeller = invoice.user.toString() === userId;

        if (!isBuyer && !isSeller) {
            throw createServiceError('Not authorized', 401);
        }

        if (status === 'Accepted' && isBuyer) {
            if (invoice.status !== 'Created') {
                throw createServiceError('Invoice already processed');
            }

            await stockService.releaseReservedStockOnAccept(invoice, session);
            invoice.status = 'Accepted';
            await invoice.save({ session });
            return invoice;
        }

        if (status === 'Rejected' && isBuyer) {
            if (invoice.status !== 'Created') {
                throw createServiceError('Invoice already processed');
            }

            await stockService.restoreReservedStock(invoice, session);
            invoice.status = 'Rejected';
            await invoice.save({ session });
            return invoice;
        }

        if (paymentStatus === 'Paid' && isBuyer) {
            invoice.paymentStatus = 'Paid';
            await invoice.save({ session });
            return invoice;
        }

        if (paymentStatus === 'Verified' && isSeller) {
            if (invoice.paymentStatus !== 'Paid') {
                throw createServiceError("Buyer hasn't marked as paid yet");
            }

            invoice.paymentStatus = 'Verified';
            invoice.status = 'Paid';
            await invoice.save({ session });
            return invoice;
        }

        throw createServiceError('Invalid status transition');
    });
};

const deleteInvoice = async ({ invoiceId, userId }) => {
    return runInTransaction(async (session) => {
        const invoice = await Invoice.findById(invoiceId, null, { session });

        if (!invoice) {
            throw createServiceError('Invoice not found', 404);
        }

        if (!userId) {
            throw createServiceError('User not found', 401);
        }

        if (invoice.user.toString() !== userId) {
            throw createServiceError('User not authorized', 401);
        }

        if (invoice.status === 'Created') {
            await stockService.restoreReservedStock(invoice, session);
        }

        await invoice.deleteOne({ session });

        return { id: invoiceId };
    });
};

module.exports = {
    getInvoicesForUser,
    getInvoiceSummaryForUser,
    getInvoiceForUser,
    getBuyerByGstin,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
};