const mongoose = require('mongoose');

const REQUEST_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Collected',
  'Cancelled',
  'Expired',
];

const requestSchema = new mongoose.Schema({
  donationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: [true, 'Donation ID is required'],
    index: true,
  },
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor ID is required'],
    index: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Receiver ID is required'],
    index: true,
  },
  requestedQuantity: {
    type: Number,
    required: [true, 'Requested quantity is required'],
    min: [1, 'Requested quantity must be at least 1'],
  },
  message: {
    type: String,
    default: '',
    trim: true,
    maxlength: [400, 'Message cannot exceed 400 characters'],
  },
  status: {
    type: String,
    enum: REQUEST_STATUSES,
    default: 'Pending',
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

requestSchema.index({ donationId: 1, receiverId: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
