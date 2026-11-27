const express = require('express');
const {
  getPlatformStats,
  getMyDonations,
} = require('../controllers/donationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, getPlatformStats);
router.get('/my-donations', protect, authorizeRoles('donor'), getMyDonations);

module.exports = router;
