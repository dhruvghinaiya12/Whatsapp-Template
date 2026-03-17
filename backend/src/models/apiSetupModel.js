// models/Contact.js
const mongoose = require('mongoose');

const apiSetupSchema = new mongoose.Schema({
  facebookAppId: { type: String },
  registerdNumber: { type: String, required: true, unique: true },
  phoneNumberId: { type: String, required: true, unique: true }, // Include country code
  wabaId: { type: String, required: true, unique: true },
  permanentToken: { type: String, required: true, unique: true },
},{
    timestamps: true
});

module.exports = mongoose.model('apiSetup', apiSetupSchema);
