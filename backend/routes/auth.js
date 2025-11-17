const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const auth = require('../middleware/auth');
const User = require('../models/User');

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Protected route accessed', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin only route to get all users
router.get('/users', auth, async (req, res) => {
  try {
    // Check if current user is admin
    const currentUser = await User.findById(req.user.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    // Get all users (excluding passwords)
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ message: 'Users retrieved successfully', users });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
