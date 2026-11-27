const Donation = require('../models/Donation');
const Request = require('../models/Request');
const User = require('../models/User');

const NON_FOOD_KEYWORDS = [
  'medicine',
  'medicines',
  'tablet',
  'tablets',
  'capsule',
  'capsules',
  'syrup',
  'pharmacy',
  'prescription',
];

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasNonFoodKeyword(title = '', description = '') {
  const combined = `${title} ${description}`.toLowerCase();
  return NON_FOOD_KEYWORDS.some((word) => combined.includes(word));
}

// Calculates straight-line distance in kilometers between two GPS coordinates.
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c * 10) / 10;
}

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

    const [totalDonations, activeDonors, availableNow, collectedDonations] =
      await Promise.all([
        Donation.countDocuments(),
        User.countDocuments({ role: 'donor' }),
        Donation.countDocuments({
          status: 'Available',
          quantity: { $gt: 0 },
          expiryTime: { $gt: new Date() },
        }),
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
        availableNow,
      },
      myStats,
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/donations (Donor only)
async function createDonation(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      quantity,
      quantityUnit,
      servings,
      preparationTime,
      expiryTime,
      pickupAddress,
      latitude,
      longitude,
      instructions,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !quantity ||
      !servings ||
      !preparationTime ||
      !expiryTime ||
      !pickupAddress
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required food donation fields.',
      });
    }

    if (hasNonFoodKeyword(title, description)) {
      return res.status(400).json({
        success: false,
        message:
          'Medicines and non-food items are not permitted on FoodShare.',
      });
    }

    const numericQty = Number(quantity);
    const numericServings = Number(servings);

    if (Number.isNaN(numericQty) || numericQty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0.',
      });
    }

    if (Number.isNaN(numericServings) || numericServings < 1) {
      return res.status(400).json({
        success: false,
        message: 'Servings must be at least 1.',
      });
    }

    const prepDate = new Date(preparationTime);
    const expiryDate = new Date(expiryTime);

    if (Number.isNaN(prepDate.getTime()) || Number.isNaN(expiryDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid preparation time or collection deadline.',
      });
    }

    if (expiryDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Safe collection deadline must be in the future.',
      });
    }

    if (expiryDate <= prepDate) {
      return res.status(400).json({
        success: false,
        message: 'Collection deadline must be after the preparation time.',
      });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    const parsedLat =
      latitude !== undefined && latitude !== '' && latitude !== null
        ? Number(latitude)
        : null;
    const parsedLng =
      longitude !== undefined && longitude !== '' && longitude !== null
        ? Number(longitude)
        : null;

    const donation = await Donation.create({
      donorId: req.user._id,
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      quantity: numericQty,
      quantityUnit: quantityUnit || 'plates',
      servings: numericServings,
      image: imagePath,
      preparationTime: prepDate,
      expiryTime: expiryDate,
      pickupAddress: String(pickupAddress).trim(),
      latitude: Number.isNaN(parsedLat) ? null : parsedLat,
      longitude: Number.isNaN(parsedLng) ? null : parsedLng,
      instructions: instructions ? String(instructions).trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: 'Food donation created successfully.',
      donation,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/donations (Available non-expired food listings with optional filters)
async function getAvailableDonations(req, res, next) {
  try {
    await syncExpiredDonations();

    const {
      search,
      category,
      location,
      sort,
      lat,
      lng,
      maxDistance,
      minServings,
    } = req.query;
    const query = {
      status: 'Available',
      quantity: { $gt: 0 },
      expiryTime: { $gt: new Date() },
    };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (minServings && !Number.isNaN(Number(minServings)) && Number(minServings) > 0) {
      query.servings = { $gte: Number(minServings) };
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    if (location && String(location).trim()) {
      query.pickupAddress = new RegExp(
        escapeRegex(String(location).trim()),
        'i'
      );
    }

    const sortOption =
      sort === 'expiry' ? { expiryTime: 1 } : { createdAt: -1 };

    const donations = await Donation.find(query)
      .populate('donorId', 'name phone address organizationName isVerified')
      .sort(sortOption);

    const userLat = lat !== undefined ? Number(lat) : NaN;
    const userLng = lng !== undefined ? Number(lng) : NaN;
    const hasUserCoords = !Number.isNaN(userLat) && !Number.isNaN(userLng);
    const radiusLimit =
      maxDistance !== undefined && maxDistance !== ''
        ? Number(maxDistance)
        : NaN;

    let results = donations.map((doc) => {
      const item = doc.toObject();
      if (
        hasUserCoords &&
        typeof item.latitude === 'number' &&
        typeof item.longitude === 'number'
      ) {
        item.distanceKm = calculateDistanceKm(
          userLat,
          userLng,
          item.latitude,
          item.longitude
        );
      } else {
        item.distanceKm = null;
      }
      return item;
    });

    if (hasUserCoords && !Number.isNaN(radiusLimit) && radiusLimit > 0) {
      results = results.filter(
        (item) => item.distanceKm !== null && item.distanceKm <= radiusLimit
      );
    }

    if (sort === 'nearest' && hasUserCoords) {
      results.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    return res.status(200).json({
      success: true,
      donations: results,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/donations/:id
async function getDonationById(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id).populate(
      'donorId',
      'name phone address organizationName isVerified'
    );

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.',
      });
    }

    if (
      donation.status === 'Available' &&
      new Date(donation.expiryTime) <= new Date()
    ) {
      donation.status = 'Expired';
      await donation.save();
    }

    return res.status(200).json({
      success: true,
      donation,
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/donations/:id/report
async function reportDonation(req, res, next) {
  try {
    const { reason } = req.body;
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a reason for reporting this listing.',
      });
    }

    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.',
      });
    }

    const alreadyReported = donation.reports.some(
      (r) => r.userId && r.userId.toString() === req.user._id.toString()
    );
    if (alreadyReported) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this listing.',
      });
    }

    donation.reports.push({
      userId: req.user._id,
      reason: String(reason).trim(),
    });
    await donation.save();

    return res.status(200).json({
      success: true,
      message: 'Thank you. Your safety report has been recorded.',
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

// PUT /api/donations/:id (Donor owner only)
async function updateDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.',
      });
    }

    if (donation.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own donations.',
      });
    }

    if (donation.status !== 'Available') {
      return res.status(400).json({
        success: false,
        message: 'Only active (Available) donations can be edited.',
      });
    }

    const {
      title,
      description,
      category,
      quantity,
      quantityUnit,
      servings,
      preparationTime,
      expiryTime,
      pickupAddress,
      instructions,
    } = req.body;

    if (title !== undefined) donation.title = String(title).trim();
    if (description !== undefined) donation.description = String(description).trim();
    if (category !== undefined) donation.category = category;
    if (quantityUnit !== undefined) donation.quantityUnit = quantityUnit;
    if (pickupAddress !== undefined) donation.pickupAddress = String(pickupAddress).trim();
    if (instructions !== undefined) donation.instructions = String(instructions).trim();

    if (quantity !== undefined) {
      const numericQty = Number(quantity);
      if (Number.isNaN(numericQty) || numericQty <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be greater than 0.',
        });
      }
      donation.quantity = numericQty;
    }

    if (servings !== undefined) {
      const numericServings = Number(servings);
      if (Number.isNaN(numericServings) || numericServings < 1) {
        return res.status(400).json({
          success: false,
          message: 'Servings must be at least 1.',
        });
      }
      donation.servings = numericServings;
    }

    if (preparationTime !== undefined) {
      const prepDate = new Date(preparationTime);
      if (Number.isNaN(prepDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid preparation time.',
        });
      }
      donation.preparationTime = prepDate;
    }

    if (expiryTime !== undefined) {
      const expiryDate = new Date(expiryTime);
      if (Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Safe collection deadline must be a valid future time.',
        });
      }
      donation.expiryTime = expiryDate;
    }

    if (donation.expiryTime <= donation.preparationTime) {
      return res.status(400).json({
        success: false,
        message: 'Collection deadline must be after the preparation time.',
      });
    }

    if (req.file) {
      donation.image = `/uploads/${req.file.filename}`;
    }

    await donation.save();

    return res.status(200).json({
      success: true,
      message: 'Donation updated successfully.',
      donation,
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/donations/:id (Donor owner only)
async function deleteDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found.',
      });
    }

    if (donation.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own donations.',
      });
    }

    if (donation.status === 'Collected') {
      return res.status(400).json({
        success: false,
        message: 'Collected donations cannot be deleted from history.',
      });
    }

    // Cancel any open requests tied to this deleted listing
    await Request.updateMany(
      { donationId: donation._id, status: 'Pending' },
      { $set: { status: 'Cancelled' } }
    );

    await donation.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Donation deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPlatformStats,
  createDonation,
  getAvailableDonations,
  getDonationById,
  reportDonation,
  getMyDonations,
  updateDonation,
  deleteDonation,
  syncExpiredDonations,
};
