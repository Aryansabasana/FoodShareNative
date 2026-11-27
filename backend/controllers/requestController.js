const Donation = require('../models/Donation');
const Notification = require('../models/Notification');
const Request = require('../models/Request');
const { syncExpiredDonations } = require('./donationController');

// Marks pending requests as Expired if their donation deadline has passed.
async function syncExpiredRequests(filter = {}) {
  await syncExpiredDonations();

  const pendingRequests = await Request.find({
    ...filter,
    status: 'Pending',
  }).populate('donationId', 'status expiryTime');

  const expiredIds = [];
  const now = new Date();

  for (let i = 0; i < pendingRequests.length; i += 1) {
    const reqDoc = pendingRequests[i];
    const donation = reqDoc.donationId;
    if (
      !donation ||
      donation.status === 'Expired' ||
      donation.status === 'Cancelled' ||
      new Date(donation.expiryTime) <= now
    ) {
      expiredIds.push(reqDoc._id);
    }
  }

  if (expiredIds.length > 0) {
    await Request.updateMany(
      { _id: { $in: expiredIds } },
      { $set: { status: 'Expired' } }
    );
  }
}

// POST /api/requests (Receiver or NGO)
async function createRequest(req, res, next) {
  try {
    const { donationId, requestedQuantity, message } = req.body;

    if (!donationId || !requestedQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Donation ID and requested quantity are required.',
      });
    }

    const numericQty = Number(requestedQuantity);
    if (Number.isNaN(numericQty) || numericQty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Requested quantity must be at least 1.',
      });
    }

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Food donation not found.',
      });
    }

    if (donation.donorId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request your own donation.',
      });
    }

    if (new Date(donation.expiryTime) <= new Date()) {
      if (donation.status === 'Available') {
        donation.status = 'Expired';
        await donation.save();
      }
      return res.status(400).json({
        success: false,
        message: 'This donation has passed its safe collection deadline.',
      });
    }

    if (donation.status !== 'Available' || donation.quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'This food donation is no longer available.',
      });
    }

    if (numericQty > donation.quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${donation.quantity} ${donation.quantityUnit} remaining.`,
      });
    }

    const existingActive = await Request.findOne({
      donationId: donation._id,
      receiverId: req.user._id,
      status: { $in: ['Pending', 'Accepted'] },
    });

    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active request for this donation.',
      });
    }

    const foodRequest = await Request.create({
      donationId: donation._id,
      donorId: donation.donorId,
      receiverId: req.user._id,
      requestedQuantity: numericQty,
      message: message ? String(message).trim() : '',
    });

    const requesterName = req.user.organizationName || req.user.name;
    await Notification.create({
      userId: donation.donorId,
      title: 'New Collection Request',
      message: `${requesterName} requested ${numericQty} ${donation.quantityUnit} of ${donation.title}.`,
      type: 'request_received',
    });

    return res.status(201).json({
      success: true,
      message: 'Food collection request sent successfully.',
      request: foodRequest,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/requests/my-requests (Receiver or NGO)
async function getMyRequests(req, res, next) {
  try {
    await syncExpiredRequests({ receiverId: req.user._id });

    const requests = await Request.find({ receiverId: req.user._id })
      .populate(
        'donationId',
        'title category quantity quantityUnit servings image pickupAddress expiryTime status'
      )
      .populate('donorId', 'name phone address')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return next(error);
  }
}

// DELETE /api/requests/:id (Receiver or NGO cancels their own pending request)
async function cancelRequest(req, res, next) {
  try {
    const foodRequest = await Request.findById(req.params.id);
    if (!foodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    if (foodRequest.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own requests.',
      });
    }

    if (foodRequest.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending requests can be cancelled.',
      });
    }

    foodRequest.status = 'Cancelled';
    await foodRequest.save();

    return res.status(200).json({
      success: true,
      message: 'Request cancelled successfully.',
      request: foodRequest,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createRequest,
  getMyRequests,
  cancelRequest,
  syncExpiredRequests,
};
