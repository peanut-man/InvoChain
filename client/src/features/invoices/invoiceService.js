import axios from 'axios';

const API_URL = 'http://localhost:5000/api/invoices/';

// Configure axios to send cookies with every request
axios.defaults.withCredentials = true;

// Create new invoice
const createInvoice = async (invoiceData) => {
    const response = await axios.post(API_URL, invoiceData);
    return response.data;
};

// Get user invoices
const getInvoices = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Delete user invoice
const deleteInvoice = async (invoiceId) => {
    const response = await axios.delete(API_URL + invoiceId);
    return response.data;
};

// Update invoice status
const updateInvoiceStatus = async (invoiceId, statusData) => {
    const response = await axios.put(API_URL + invoiceId + '/status', statusData);
    return response.data;
};

// Get buyer by GSTIN
const getBuyerByGstin = async (gstin) => {
    const response = await axios.post(API_URL + 'gstin', { gstin });
    return response.data;
};

const invoiceService = {
    createInvoice,
    getInvoices,
    deleteInvoice,
    updateInvoiceStatus,
    getBuyerByGstin,
};

export default invoiceService;
