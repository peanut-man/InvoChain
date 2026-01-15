import axios from 'axios';

const API_URL = 'http://localhost:5000/api/inventory/';

// Get user inventory
const getInventory = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Add new inventory item
const addItem = async (itemData) => {
    const response = await axios.post(API_URL, itemData);
    return response.data;
};

// Update inventory item
const updateItem = async (itemId, itemData) => {
    const response = await axios.put(API_URL + itemId, itemData);
    return response.data;
};

// Delete inventory item
const deleteItem = async (itemId) => {
    const response = await axios.delete(API_URL + itemId);
    return response.data;
};

const inventoryService = {
    getInventory,
    addItem,
    updateItem,
    deleteItem,
};

export default inventoryService;
