const express = require('express');
const User = require('../models/User');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// @desc    Get all admins
// @route   GET /api/admin-management/admins
// @access  Private/Admin
router.get('/admins', protect, admin, async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('-password');
    res.json({
      success: true,
      count: admins.length,
      admins
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add new admin
// @route   POST /api/admin-management/add-admin
// @access  Private/Admin
router.post('/add-admin', protect, admin, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new admin
    const newAdmin = await User.create({
      name,
      email,
      password,
      role: 'admin'
    });

    res.status(201).json({
      success: true,
      message: 'New admin added successfully!',
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role
      }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Remove admin (demote to user)
// @route   DELETE /api/admin-management/remove-admin/:id
// @access  Private/Admin
router.delete('/remove-admin/:id', protect, admin, async (req, res) => {
  try {
    const adminToRemove = await User.findById(req.params.id);

    if (!adminToRemove) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent self-removal
    if (adminToRemove._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot remove yourself as admin' });
    }

    // Demote to user
    adminToRemove.role = 'user';
    await adminToRemove.save();

    res.json({
      success: true,
      message: 'Admin removed successfully (demoted to user)',
      admin: {
        id: adminToRemove._id,
        name: adminToRemove.name,
        email: adminToRemove.email,
        role: adminToRemove.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;