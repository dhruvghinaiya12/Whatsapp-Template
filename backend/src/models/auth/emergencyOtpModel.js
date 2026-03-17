const mongoose = require('mongoose')

const emergencyOtpSchema = new mongoose.Schema({
    otpSetBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'auth'
    },
    otp:{
        type: String
    }
}, { timestamps: true });

const emergencyOtpModel = mongoose.model('emergencyotp', emergencyOtpSchema);

module.exports = emergencyOtpModel;