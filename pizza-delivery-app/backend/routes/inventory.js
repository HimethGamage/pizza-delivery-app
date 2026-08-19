const router = require('express').Router();
const Inventory = require('../models/Inventory');

// Get all inventory items
router.get('/', async (req, res) => {
    try {
        const items = await Inventory.find();
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add inventory item (Admin helper)
router.post('/add', async (req, res) => {
    try {
        const { itemName, category, stock, threshold } = req.body;
        const newItem = new Inventory({ itemName, category, stock, threshold });
        await newItem.save();
        res.status(201).json({ message: "Inventory item added successfully!", newItem });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update stock manually
router.put('/:id', async (req, res) => {
    try {
        const { stock } = req.body;
        const updatedItem = await Inventory.findByIdAndUpdate(
            req.params.id, 
            { stock }, 
            { new: true }
        );
        res.json({ message: "Stock updated successfully!", updatedItem });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;