const Review = require('../models/Review');
const Movie = require('../models/Movie');

// @desc    Get all reviews for a movie
// @route   GET /api/reviews/movie/:movieId
// @access  Public
const getReviewsByMovie = async (req, res) => {
  try {
    const reviews = await Review.find({ movie: req.params.movieId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add review to a movie
// @route   POST /api/reviews
// @access  Private
const addReview = async (req, res) => {
  try {
    const { movie: movieId, rating, comment } = req.body;

    // Check if user already reviewed this movie
    const existingReview = await Review.findOne({
      movie: movieId,
      user: req.user._id
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this movie' });
    }

    const review = await Review.create({
      movie: movieId,
      user: req.user._id,
      rating,
      comment
    });

    // Update movie's average rating and total reviews
    const movie = await Movie.findById(movieId);
    if (movie) {
      const reviews = await Review.find({ movie: movieId });
      const totalReviews = reviews.length;
      const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / totalReviews;
      
      movie.averageRating = parseFloat(averageRating.toFixed(1));
      movie.totalReviews = totalReviews;
      await movie.save();
    }

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    review = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    // Update movie's average rating
    const reviews = await Review.find({ movie: review.movie });
    const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    
    await Movie.findByIdAndUpdate(review.movie, {
      averageRating: parseFloat(averageRating.toFixed(1))
    });

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: review
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    await review.deleteOne();

    // Update movie's average rating
    const reviews = await Review.find({ movie: review.movie });
    if (reviews.length > 0) {
      const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
      await Movie.findByIdAndUpdate(review.movie, {
        averageRating: parseFloat(averageRating.toFixed(1)),
        totalReviews: reviews.length
      });
    } else {
      await Movie.findByIdAndUpdate(review.movie, {
        averageRating: 0,
        totalReviews: 0
      });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('movie', 'title posterUrl')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getReviewsByMovie,
  addReview,
  updateReview,
  deleteReview,
  getMyReviews
};