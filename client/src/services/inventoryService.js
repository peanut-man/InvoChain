import api from './api';

// Get user inventory
const getInventory = async () => {
    const response = await api.get('/inventory');
    return response.data;
};

// Add new inventory item
const addItem = async (itemData) => {
    const response = await api.post('/inventory', itemData);
    return response.data;
};

// Update inventory item
const updateItem = async (itemId, itemData) => {
    const response = await api.put(`/inventory/${itemId}`, itemData);
    return response.data;
};

// Delete inventory item
const deleteItem = async (itemId) => {
    const response = await api.delete(`/inventory/${itemId}`);
    return response.data;
};

const inventoryService = {
    getInventory,
    addItem,
    updateItem,
    deleteItem,
};

export default inventoryService;
