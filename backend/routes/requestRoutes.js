const express = require('express');
const {
  createRequest,
  getMyRequests,
  cancelRequest,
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
router.delete(
  '/:id',
  protect,
  authorizeRoles('receiver', 'ngo'),
  cancelRequest
);

module.exports = router;
