const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  contactIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
    },
  ],
  description: { type: String },
  admin_id: { type: mongoose.Schema.Types.ObjectId, ref: 'auth' },
  group_created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'auth' },
},{
    timestamps: true
});

module.exports = mongoose.model('Group', groupSchema);
