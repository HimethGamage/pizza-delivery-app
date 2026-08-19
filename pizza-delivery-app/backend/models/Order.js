const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    pizzaDetails: { type: Object, required: true },
    totalAmount: { type: Number, required: true },
    paymentStatus: { type: String, default: 'Paid' },
    orderStatus: { type: String, default: 'Order Received' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);