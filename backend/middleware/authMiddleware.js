const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Admin middleware - only allow admins
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

// Organizer middleware - check if user is organizer of an event
const organizer = async (req, res, next) => {
  const Event = require('../models/Event');
  const event = await Event.findById(req.params.id);
  
  if (event && event.organizer.toString() === req.user._id.toString()) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as organizer' });
  }
};

module.exports = { protect, admin, organizer };