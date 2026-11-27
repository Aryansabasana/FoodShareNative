const express = require('express');
const {
  getProfile,
  updateProfile,
  verifyNgoDemo,
} = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const uploadImage = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put(
  '/profile',
  protect,
  uploadImage.single('profileImage'),
  updateProfile
);
router.put('/verify-ngo', protect, authorizeRoles('ngo'), verifyNgoDemo);

module.exports = router;
