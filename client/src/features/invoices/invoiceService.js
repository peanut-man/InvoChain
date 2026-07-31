import api from '../../services/api';

// Create new invoice
const createInvoice = async (invoiceData) => {
    const response = await api.post('/invoices', invoiceData);
    return response.data;
};

// Get user invoices
const getInvoices = async () => {
    const response = await api.get('/invoices');
    return response.data;
};

const getSummary = async () => {
    const response = await api.get('/invoices/summary');
    return response.data;
};

// Delete user invoice
const deleteInvoice = async (invoiceId) => {
    const response = await api.delete(`/invoices/${invoiceId}`);
    return response.data;
};

// Update invoice status
const updateInvoiceStatus = async (invoiceId, statusData) => {
    const response = await api.put(`/invoices/${invoiceId}/status`, statusData);
    return response.data;
};

// Get buyer by GSTIN
const getBuyerByGstin = async (gstin) => {
    const response = await api.post('/invoices/gstin', { gstin });
    return response.data;
};

const invoiceService = {
    createInvoice,
    getInvoices,
    getSummary,
    deleteInvoice,
    updateInvoiceStatus,
    getBuyerByGstin,
};

export default invoiceService;
