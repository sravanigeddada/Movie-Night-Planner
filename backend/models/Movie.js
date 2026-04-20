const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a movie title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: 500
  },
  genre: {
    type: String,
    required: [true, 'Please add a genre'],
    enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Other']
  },
  language: {
    type: String,
    required: [true, 'Please add a language'],
    default: 'English'
  },
  releaseYear: {
    type: Number,
    required: [true, 'Please add a release year']
  },
  duration: {
    type: String,
    required: [true, 'Please add movie duration']
  },
  director: {
    type: String,
    required: [true, 'Please add director name']
  },
  cast: {
    type: [String],
    required: true
  },
  posterUrl: {
    type: String,
    default: 'https://via.placeholder.com/300x450?text=No+Image'
  },
  trailerUrl: {
    type: String,
    default: ''
  },
  fullMovieUrl: {
    type: String,
    default: ''
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalVotes: {
    type: Number,
    default: 0
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Movie', movieSchema);