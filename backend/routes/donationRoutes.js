const express = require('express');
const {
  getPlatformStats,
  createDonation,
  getMyDonations,
  updateDonation,
  deleteDonation,
} = require('../controllers/donationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const uploadImage = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/stats', protect, getPlatformStats);
router.get('/my-donations', protect, authorizeRoles('donor'), getMyDonations);

router.post(
  '/',
  protect,
  authorizeRoles('donor'),
  uploadImage.single('image'),
  createDonation
);

router.put(
  '/:id',
  protect,
  authorizeRoles('donor'),
  uploadImage.single('image'),
  updateDonation
);

router.delete('/:id', protect, authorizeRoles('donor'), deleteDonation);

module.exports = router;
