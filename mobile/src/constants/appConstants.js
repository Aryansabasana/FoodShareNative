// Shared constants used across mobile screens (roles, categories, statuses, and safety notice).

export const USER_ROLES = {
  DONOR: 'donor',
  RECEIVER: 'receiver',
  NGO: 'ngo',
};

export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Packaged Food',
  'Dairy & Beverages',
  'Event Surplus',
];

export const QUANTITY_UNITS = ['plates', 'kg', 'boxes', 'packets', 'liters'];

export const REQUEST_STATUSES = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  COLLECTED: 'Collected',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};

export const FOOD_SAFETY_DISCLAIMER =
  'Donors are responsible for declaring accurate preparation time, storage details, and safe collection deadlines. FoodShare does not inspect or guarantee food safety—please verify freshness before consuming.';
