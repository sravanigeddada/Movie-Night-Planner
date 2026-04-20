const Event = require('../models/Event');
const Message = require('../models/Message');
const Movie = require('../models/Movie');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { status, sort } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    let sortOption = {};
    if (sort === 'date') {
      sortOption = { eventDate: 1, eventTime: 1 };
    } else {
      sortOption = { createdAt: -1 };
    }
    
    const events = await Event.find(query)
      .populate('movie', 'title posterUrl')
      .populate('organizer', 'name email')
      .populate('attendees.user', 'name email')
      .sort(sortOption);

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('movie', 'title description posterUrl')
      .populate('organizer', 'name email')
      .populate('attendees.user', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private
const createEvent = async (req, res) => {
  try {
    const { movie, title, description, eventDate, eventTime, location, maxAttendees } = req.body;

    // Check if movie exists
    const movieExists = await Movie.findById(movie);
    if (!movieExists) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const event = await Event.create({
      movie,
      organizer: req.user._id,
      title,
      description,
      eventDate,
      eventTime,
      location: location || 'Online',
      maxAttendees: maxAttendees || 50,
      attendees: [{
        user: req.user._id,
        status: 'confirmed',
        joinedAt: Date.now()
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
const updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Join event
// @route   POST /api/events/:id/join
// @access  Private
const joinEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if already attending
    const alreadyAttending = event.attendees.find(
      attendee => attendee.user.toString() === req.user._id.toString()
    );

    if (alreadyAttending) {
      return res.status(400).json({ message: 'You are already attending this event' });
    }

    // Check if event is full
    if (event.attendees.length >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    event.attendees.push({
      user: req.user._id,
      status: 'confirmed'
    });

    await event.save();

    res.json({
      success: true,
      message: 'Successfully joined the event',
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Leave event
// @route   POST /api/events/:id/leave
// @access  Private
const leaveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Organizer cannot leave
    if (event.organizer.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Organizer cannot leave the event. Delete the event instead.' });
    }

    event.attendees = event.attendees.filter(
      attendee => attendee.user.toString() !== req.user._id.toString()
    );

    await event.save();

    res.json({
      success: true,
      message: 'Successfully left the event',
      event
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get user's events
// @route   GET /api/events/my-events
// @access  Private
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      $or: [
        { organizer: req.user._id },
        { 'attendees.user': req.user._id }
      ]
    })
      .populate('movie', 'title posterUrl')
      .populate('organizer', 'name email')
      .populate('attendees.user', 'name email')
      .sort({ eventDate: 1, eventTime: 1 });

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  joinEvent,
  leaveEvent,
  getMyEvents
};