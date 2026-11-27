const Donation = require('../models/Donation');
const Request = require('../models/Request');
const User = require('../models/User');

// Marks expired active donations so donors and receivers see accurate statuses.
async function syncExpiredDonations(filter = {}) {
  await Donation.updateMany(
    {
      ...filter,
      status: 'Available',
      expiryTime: { $lte: new Date() },
    },
    { $set: { status: 'Expired' } }
  );
}

// GET /api/donations/stats
async function getPlatformStats(req, res, next) {
  try {
    await syncExpiredDonations();

    const [totalDonations, activeDonors, collectedDonations] = await Promise.all([
      Donation.countDocuments(),
      User.countDocuments({ role: 'donor' }),
      Donation.find({ status: 'Collected' }).select('servings'),
    ]);

    let mealsShared = 0;
    for (let i = 0; i < collectedDonations.length; i += 1) {
      mealsShared += collectedDonations[i].servings || 0;
    }

    let myStats = null;
    if (req.user.role === 'donor') {
      const [myTotal, myActive, myCollected, pendingRequests] = await Promise.all([
        Donation.countDocuments({ donorId: req.user._id }),
        Donation.countDocuments({ donorId: req.user._id, status: 'Available' }),
        Donation.countDocuments({ donorId: req.user._id, status: 'Collected' }),
        Request.countDocuments({ donorId: req.user._id, status: 'Pending' }),
      ]);

      myStats = {
        myTotal,
        myActive,
        myCollected,
        pendingRequests,
      };
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalDonations,
        mealsShared,
        activeDonors,
      },
      myStats,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/donations/my-donations (Donor only)
async function getMyDonations(req, res, next) {
  try {
    await syncExpiredDonations({ donorId: req.user._id });

    const donations = await Donation.find({ donorId: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      donations,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPlatformStats,
  getMyDonations,
  syncExpiredDonations,
};
