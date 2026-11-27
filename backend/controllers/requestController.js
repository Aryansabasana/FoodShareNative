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

// GET /api/requests/received (Donor views incoming requests)
async function getReceivedRequests(req, res, next) {
  try {
    await syncExpiredRequests({ donorId: req.user._id });

    const requests = await Request.find({ donorId: req.user._id })
      .populate(
        'donationId',
        'title category quantity quantityUnit servings image pickupAddress expiryTime status'
      )
      .populate(
        'receiverId',
        'name phone address role organizationName isVerified'
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/requests/:id/status (Donor accepts, rejects, or marks collected)
async function updateRequestStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowedTargets = ['Accepted', 'Rejected', 'Collected'];

    if (!allowedTargets.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Accepted, Rejected, or Collected.',
      });
    }

    const foodRequest = await Request.findById(req.params.id);
    if (!foodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    if (foodRequest.donorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage requests for your own donations.',
      });
    }

    const donation = await Donation.findById(foodRequest.donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Associated donation no longer exists.',
      });
    }

    if (status === 'Accepted') {
      if (foodRequest.status !== 'Pending') {
        return res.status(400).json({
          success: false,
          message: 'Only pending requests can be accepted.',
        });
      }

      // Atomic check-and-decrement prevents two requests from exceeding remaining quantity
      const updatedDonation = await Donation.findOneAndUpdate(
        {
          _id: donation._id,
          status: 'Available',
          quantity: { $gte: foodRequest.requestedQuantity },
          expiryTime: { $gt: new Date() },
        },
        {
          $inc: { quantity: -foodRequest.requestedQuantity },
        },
        { new: true }
      );

      if (!updatedDonation) {
        return res.status(400).json({
          success: false,
          message:
            'Not enough remaining quantity or this donation has already expired.',
        });
      }

      foodRequest.status = 'Accepted';
      await foodRequest.save();

      await Notification.create({
        userId: foodRequest.receiverId,
        title: 'Request Accepted!',
        message: `Your request for ${foodRequest.requestedQuantity} ${donation.quantityUnit} of ${donation.title} was accepted.`,
        type: 'request_accepted',
      });

      return res.status(200).json({
        success: true,
        message: 'Request accepted successfully.',
        request: foodRequest,
      });
    }

    if (status === 'Rejected') {
      if (foodRequest.status !== 'Pending') {
        return res.status(400).json({
          success: false,
          message: 'Only pending requests can be rejected.',
        });
      }

      foodRequest.status = 'Rejected';
      await foodRequest.save();

      await Notification.create({
        userId: foodRequest.receiverId,
        title: 'Request Declined',
        message: `Your request for ${donation.title} was declined by the donor.`,
        type: 'request_rejected',
      });

      return res.status(200).json({
        success: true,
        message: 'Request rejected.',
        request: foodRequest,
      });
    }

    // status === 'Collected'
    if (foodRequest.status !== 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted requests can be marked as collected.',
      });
    }

    foodRequest.status = 'Collected';
    await foodRequest.save();

    // Mark donation Collected once remaining quantity is 0 and no accepted pickups remain
    const otherAcceptedCount = await Request.countDocuments({
      donationId: donation._id,
      status: 'Accepted',
    });

    if (donation.quantity === 0 && otherAcceptedCount === 0) {
      donation.status = 'Collected';
      await donation.save();

      await Request.updateMany(
        { donationId: donation._id, status: 'Pending' },
        { $set: { status: 'Rejected' } }
      );
    }

    await Notification.create({
      userId: foodRequest.receiverId,
      title: 'Food Collection Completed',
      message: `Thank you! Collection of ${donation.title} has been marked as collected.`,
      type: 'donation_collected',
    });

    return res.status(200).json({
      success: true,
      message: 'Marked as collected!',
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
  getReceivedRequests,
  updateRequestStatus,
  syncExpiredRequests,
};
