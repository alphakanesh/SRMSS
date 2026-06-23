const mongoose = require('mongoose');

const fuelSchema = new mongoose.Schema({
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
  date: { type: Date, required: true },
  liters: { type: Number, required: true },
  costPerLiter: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  mileageAtFill: { type: Number },
  fuelStation: { type: String },
  fuelType: { type: String, enum: ['diesel', 'petrol', 'electric'], default: 'diesel' },
  kmSinceLastFill: { type: Number },
  efficiency: { type: Number }, // km per liter
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

fuelSchema.pre('save', function(next) {
  if (this.liters && this.kmSinceLastFill) {
    this.efficiency = parseFloat((this.kmSinceLastFill / this.liters).toFixed(2));
  }
  next();
});

module.exports = mongoose.model('Fuel', fuelSchema);