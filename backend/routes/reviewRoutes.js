const express = require('express');
const {
  getReviewsByMovie,
  addReview,
  updateReview,
  deleteReview,
  getMyReviews
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/movie/:movieId', getReviewsByMovie);
router.get('/my-reviews', protect, getMyReviews);

router.route('/')
  .post(protect, addReview);

router.route('/:id')
  .put(protect, updateReview)
  .delete(protect, deleteReview);

module.exports = router;