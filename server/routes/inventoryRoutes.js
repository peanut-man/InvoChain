const express = require('express');
const router = express.Router();
const {
    getInventory,
    addItem,
    updateItem,
    deleteItem,
} = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const {
    addItemValidators,
    updateItemValidators,
    inventoryIdParamValidator,
} = require('../validators/inventoryValidators');

router.route('/').get(protect, getInventory).post(protect, addItemValidators, addItem);
router.route('/:id').put(protect, updateItemValidators, updateItem).delete(protect, inventoryIdParamValidator, deleteItem);

module.exports = router;
