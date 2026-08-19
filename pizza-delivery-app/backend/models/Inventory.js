const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    itemName: { type: String, required: true }, // e.g., Thin Crust, Tomato Sauce, Mozzarella, Mushroom
    category: { type: String, enum: ['base', 'sauce', 'cheese', 'vegetable'], required: true },
    stock: { type: Number, required: true, default: 0 },
    threshold: { type: Number, required: true, default: 20 } // Low stock alert limit
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);