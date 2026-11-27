const User = require('../models/User');
const formatUser = require('../utils/formatUser');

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
  verifyNgoDemo,
};
