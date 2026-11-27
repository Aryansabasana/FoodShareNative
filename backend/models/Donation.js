const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Packaged Food',
  'Dairy & Beverages',
  'Event Surplus',
];

const QUANTITY_UNITS = ['plates', 'kg', 'boxes', 'packets', 'liters'];

const donationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor ID is required'],
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Food title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  category: {
    type: String,
    required: [true, 'Food category is required'],
    enum: {
      values: FOOD_CATEGORIES,
      message: 'Please select a valid food category (non-food items are not allowed)',
    },
    index: true,
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
  },
  quantityUnit: {
    type: String,
    required: true,
    enum: QUANTITY_UNITS,
    default: 'plates',
  },
  servings: {
    type: Number,
    required: [true, 'Estimated servings count is required'],
    min: [1, 'Servings must be at least 1'],
  },
  image: {
    type: String,
    default: '',
  },
  preparationTime: {
    type: Date,
    required: [true, 'Preparation time is required'],
  },
  expiryTime: {
    type: Date,
    required: [true, 'Safe collection deadline is required'],
    index: true,
  },
  pickupAddress: {
    type: String,
    required: [true, 'Pickup address is required'],
    trim: true,
  },
  latitude: {
    type: Number,
    default: null,
  },
  longitude: {
    type: Number,
    default: null,
  },
  instructions: {
    type: String,
    default: '',
    trim: true,
    maxlength: [500, 'Instructions cannot exceed 500 characters'],
  },
  status: {
    type: String,
    enum: ['Available', 'Collected', 'Expired', 'Cancelled'],
    default: 'Available',
    index: true,
  },
  reports: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      reason: {
        type: String,
        trim: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Speeds up active donation discovery queries sorted by newest first
donationSchema.index({ status: 1, expiryTime: 1, createdAt: -1 });

module.exports = mongoose.model('Donation', donationSchema);
module.exports.FOOD_CATEGORIES = FOOD_CATEGORIES;
module.exports.QUANTITY_UNITS = QUANTITY_UNITS;
