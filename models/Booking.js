const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  spotNumber: { type: String, required: true },
  carPlate: { type: String, required: true },
  hours: { type: Number, required: true },
  status: { type: String, enum: ['Active', 'Completed'], default: 'Active' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);