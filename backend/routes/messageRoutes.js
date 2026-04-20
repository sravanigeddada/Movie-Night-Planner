const express = require('express');
const {
  getMessagesByEvent,
  addMessage,
  deleteMessage,
  getMyMessages
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/event/:eventId', protect, getMessagesByEvent);
router.get('/my-messages', protect, getMyMessages);

router.route('/')
  .post(protect, addMessage);

router.route('/:id')
  .delete(protect, deleteMessage);

module.exports = router;