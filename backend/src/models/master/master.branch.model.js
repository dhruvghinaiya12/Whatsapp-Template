const mongoose = require('mongoose');
require('dotenv').config();

const branchSchema = new mongoose.Schema({
    branchName: {
        type: String,
        required: true,
    },
    branchLocation: {
        type: String,
        required: true
    },
    admin_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        required: true
    },
    branch_created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth',
        required: true
    },
}, { timestamps: true });

const branchModel = mongoose.model('Branch', branchSchema);

module.exports = branchModel;

