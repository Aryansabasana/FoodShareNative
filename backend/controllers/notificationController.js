const Donation = require('../models/Donation');
const Notification = require('../models/Notification');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Creates deadline reminders for active donations expiring within 2 hours.
async function checkApproachingDeadlines(userId) {
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  const soonExpiring = await Donation.find({
    donorId: userId,
    status: 'Available',
    quantity: { $gt: 0 },
    expiryTime: { $gt: now, $lte: twoHoursLater },
  });

  for (let i = 0; i < soonExpiring.length; i += 1) {
    const donation = soonExpiring[i];
    const recentExists = await Notification.findOne({
      userId,
      type: 'deadline_reminder',
      message: { $regex: escapeRegex(donation.title), $options: 'i' },
      createdAt: { $gte: new Date(now.getTime() - 3 * 60 * 60 * 1000) },
    });

    if (!recentExists) {
      await Notification.create({
        userId,
        title: 'Collection Deadline Approaching',
        message: `"${donation.title}" will expire soon (${new Date(
          donation.expiryTime
        ).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}).`,
        type: 'deadline_reminder',
      });
    }
  }
}

// GET /api/notifications
async function getNotifications(req, res, next) {
  try {
    if (req.user.role === 'donor') {
      await checkApproachingDeadlines(req.user._id);
    }

    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/notifications/:id/read
async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      });
    }

    if (notification.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own notifications.',
      });
    }

    notification.isRead = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    return next(error);
  }
}

// PUT /api/notifications/read-all
async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllRead,
};
