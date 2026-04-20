const express = require('express');
const {
  getMovies,
  getMovie,
  addMovie,
  updateMovie,
  deleteMovie,
  voteForMovie,
  getMovieStats
} = require('../controllers/movieController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getMovies)
  .post(protect, admin, addMovie);

router.get('/stats/overview', protect, admin, getMovieStats);

router.route('/:id')
  .get(getMovie)
  .put(protect, admin, updateMovie)
  .delete(protect, admin, deleteMovie);

router.post('/:id/vote', protect, voteForMovie);

module.exports = router;