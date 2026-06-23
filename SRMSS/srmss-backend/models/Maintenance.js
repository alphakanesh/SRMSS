const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  type: { type: String, enum: ['routine', 'corrective', 'preventive', 'emergency'], required: true },
  description: { type: String, required: true },
  serviceDate: { type: Date, required: true },
  completedDate: { type: Date },
  mileageAtService: { type: Number },
  cost: { type: Number, default: 0 },
  serviceProvider: { type: String },
  partsReplaced: [{ partName: String, cost: Number }],
  status: { type: String, enum: ['scheduled', 'in-progress', 'completed', 'cancelled'], default: 'scheduled' },
  nextServiceDue: { type: Date },
  nextServiceMileage: { type: Number },
  performedBy: { type: String },
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Maintenance', maintenanceSchema);