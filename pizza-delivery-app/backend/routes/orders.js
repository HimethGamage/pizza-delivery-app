const router = require('express').Router();
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Create New Order (Pizza Builder & Checkout success)
router.post('/', async (req, res) => {
    try {
        const { size, crust, toppings } = req.body;

        // 1. Get user ID from Authorization token
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
                userId = decoded.id;
            } catch (e) {}
        }

        // Fallback to first user if token is missing
        if (!userId) {
            const dummyUser = await User.findOne();
            if (dummyUser) userId = dummyUser._id;
        }

        // 2. Calculate Total Amount securely on backend
        const pizzaPrices = { Small: 8, Medium: 10, Large: 12, Thin: 0, Thick: 1, 'Stuffed Crust': 2 };
        const toppingPrice = 1.5;
        const totalAmount = (pizzaPrices[size] || 10) + (pizzaPrices[crust] || 0) + ((toppings || []).length * toppingPrice);

        const pizzaDetails = { size, crust, toppings: toppings || [] };

        // 3. Save Order
        const newOrder = new Order({
            user: userId,
            pizzaDetails,
            totalAmount,
            paymentStatus: 'Paid',
            orderStatus: 'Order Received'
        });

        await newOrder.save();

        // 4. Automatically decrement stock
        const itemsToDecrement = [size, crust, ...(toppings || [])].filter(Boolean);

        for (let itemName of itemsToDecrement) {
            await Inventory.findOneAndUpdate(
                { itemName: itemName },
                { $inc: { stock: -1 } }
            );
        }

        res.status(201).json({ message: "Order placed successfully & stock updated!", newOrder });
    } catch (err) {
        console.error("Order creation error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Get all orders (Admin panel or User dashboard)
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find().populate('user', 'username');
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Order Status
router.put('/status/:id', async (req, res) => {
    try {
        const { orderStatus } = req.body;
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { new: true }
        );
        res.json({ message: "Order status updated!", updatedOrder });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;