const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const formatUser = require('../utils/formatUser');

const ALLOWED_ROLES = ['donor', 'receiver', 'ngo'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
async function registerUser(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      address,
      organizationName,
    } = req.body;

    if (!name || !email || !password || !phone || !role || !address) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required registration fields.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const phoneDigits = String(phone).replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10 to 15 digit phone number.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be donor, receiver, or ngo.',
      });
    }

    if (role === 'ngo' && !String(organizationName || '').trim()) {
      return res.status(400).json({
        success: false,
        message: 'Organization name is required for NGO accounts.',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: String(phone).trim(),
      role,
      address: String(address).trim(),
      organizationName:
        role === 'ngo' ? String(organizationName).trim() : '',
      isVerified: false,
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

// POST /api/auth/login
async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordCorrect = await user.comparePassword(String(password));
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

// GET /api/auth/me (Protected)
async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
};
