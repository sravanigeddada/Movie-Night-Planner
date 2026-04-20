const Movie = require('../models/Movie');
const Review = require('../models/Review');

// @desc    Get all movies
// @route   GET /api/movies
// @access  Public
const getMovies = async (req, res) => {
  try {
    const { genre, search, sort } = req.query;
    
    let query = {};
    
    if (genre && genre !== 'All') {
      query.genre = genre;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { director: { $regex: search, $options: 'i' } }
      ];
    }
    
    let sortOption = {};
    if (sort === 'rating') {
      sortOption = { averageRating: -1 };
    } else if (sort === 'votes') {
      sortOption = { totalVotes: -1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    } else {
      sortOption = { title: 1 };
    }
    
    const movies = await Movie.find(query).sort(sortOption).populate('addedBy', 'name email');
    
    res.json({
      success: true,
      count: movies.length,
      data: movies
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single movie
// @route   GET /api/movies/:id
// @access  Public
const getMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id)
      .populate('addedBy', 'name email');

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json({
      success: true,
      data: movie
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new movie (Admin only)
// @route   POST /api/movies
// @access  Private/Admin
const addMovie = async (req, res) => {
  try {
    const movie = await Movie.create({
      ...req.body,
      addedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: movie
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update movie (Admin only)
// @route   PUT /api/movies/:id
// @access  Private/Admin
const updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: movie
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete movie (Admin only)
// @route   DELETE /api/movies/:id
// @access  Private/Admin
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await movie.deleteOne();

    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Vote for a movie
// @route   POST /api/movies/:id/vote
// @access  Private
const voteForMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    movie.totalVotes += 1;
    await movie.save();

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      data: { totalVotes: movie.totalVotes }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get movie statistics
// @route   GET /api/movies/stats/overview
// @access  Private/Admin
const getMovieStats = async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const totalVotes = await Movie.aggregate([
      { $group: { _id: null, total: { $sum: '$totalVotes' } } }
    ]);
    const avgRating = await Movie.aggregate([
      { $group: { _id: null, average: { $avg: '$averageRating' } } }
    ]);
    const genreCount = await Movie.aggregate([
      { $group: { _id: '$genre', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        totalMovies,
        totalVotes: totalVotes[0]?.total || 0,
        averageRating: avgRating[0]?.average?.toFixed(1) || 0,
        genreDistribution: genreCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMovies,
  getMovie,
  addMovie,
  updateMovie,
  deleteMovie,
  voteForMovie,
  getMovieStats
};