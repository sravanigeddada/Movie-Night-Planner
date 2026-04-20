const Message = require('../models/Message');
const Event = require('../models/Event');

// @desc    Get all messages for an event
// @route   GET /api/messages/event/:eventId
// @access  Private
const getMessagesByEvent = async (req, res) => {
  try {
    const messages = await Message.find({ event: req.params.eventId })
      .populate('user', 'name email')
      .sort({ createdAt: 1 }); // Oldest first for chat flow

    res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add message to event discussion
// @route   POST /api/messages
// @access  Private
const addMessage = async (req, res) => {
  try {
    const { event, message } = req.body;

    // Check if event exists
    const eventExists = await Event.findById(event);
    if (!eventExists) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const newMessage = await Message.create({
      event,
      user: req.user._id,
      message
    });

    // Populate user info before sending response
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      message: populatedMessage
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete message
// @route   DELETE /api/messages/:id
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if user owns the message or is admin
    if (message.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this message' });
    }

    await message.deleteOne();

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's messages
// @route   GET /api/messages/my-messages
// @access  Private
const getMyMessages = async (req, res) => {
  try {
    const messages = await Message.find({ user: req.user._id })
      .populate('event', 'title movie')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMessagesByEvent,
  addMessage,
  deleteMessage,
  getMyMessages
};