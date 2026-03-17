const mongoose = require('mongoose');
require('dotenv').config();

const subscriptionSchema = new mongoose.Schema({
    planName: {
        type: String,
        required: true,
    },
    duration: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    plan_created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        required: true
    },
}, { timestamps: true });

const subscriptionModel = mongoose.model('Subscription', subscriptionSchema);

module.exports = subscriptionModel;

