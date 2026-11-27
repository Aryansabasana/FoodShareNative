const express = require('express');
const {
  getPlatformStats,
  createDonation,
  getAvailableDonations,
  getDonationById,
  reportDonation,
  getMyDonations,
  updateDonation,
  deleteDonation,
} = require('../controllers/donationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const uploadImage = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/stats', protect, getPlatformStats);
router.get('/my-donations', protect, authorizeRoles('donor'), getMyDonations);
router.get('/', protect, getAvailableDonations);
router.get('/:id', protect, getDonationById);
router.post('/:id/report', protect, reportDonation);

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
