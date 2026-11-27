const express = require('express');
const {
  createRequest,
  getMyRequests,
  cancelRequest,
  getReceivedRequests,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, authorizeRoles('receiver', 'ngo'), createRequest);
router.get(
  '/my-requests',
  protect,
  authorizeRoles('receiver', 'ngo'),
  getMyRequests
);
router.get(
  '/received',
  protect,
  authorizeRoles('donor'),
  getReceivedRequests
);
router.put(
  '/:id/status',
  protect,
  authorizeRoles('donor'),
  updateRequestStatus
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('receiver', 'ngo'),
  cancelRequest
);

module.exports = router;
