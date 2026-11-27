const User = require('../models/User');
const formatUser = require('../utils/formatUser');

// GET /api/users/profile
async function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
}

// PUT /api/users/profile
async function updateProfile(req, res, next) {
  try {
    const { name, phone, address, organizationName } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty.',
        });
      }
      user.name = String(name).trim();
    }

    if (phone !== undefined) {
      const digits = String(phone).replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid 10 to 15 digit phone number.',
        });
      }
      user.phone = String(phone).trim();
    }

    if (address !== undefined) {
      if (!String(address).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Address cannot be empty.',
        });
      }
      user.address = String(address).trim();
    }

    if (user.role === 'ngo' && organizationName !== undefined) {
      if (!String(organizationName).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Organization name cannot be empty for NGOs.',
        });
      }
      user.organizationName = String(organizationName).trim();
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/users/verify-ngo (Simple demo verification for NGO accounts)
async function verifyNgoDemo(req, res, next) {
  try {
    if (req.user.role !== 'ngo') {
      return res.status(403).json({
        success: false,
        message: 'Only NGO accounts can verify an organization.',
      });
    }

    const { organizationName } = req.body;
    const user = await User.findById(req.user._id);

    if (organizationName && String(organizationName).trim()) {
      user.organizationName = String(organizationName).trim();
    }

    if (!user.organizationName) {
      return res.status(400).json({
        success: false,
        message: 'Organization name is required for verification.',
      });
    }

    user.isVerified = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Organization verified successfully for FoodShare demo.',
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  verifyNgoDemo,
};
