const express = require('express');
const { verifyNgoDemo } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.put('/verify-ngo', protect, authorizeRoles('ngo'), verifyNgoDemo);

module.exports = router;
