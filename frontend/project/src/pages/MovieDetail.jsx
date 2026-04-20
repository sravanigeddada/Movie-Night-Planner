import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { movieAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMovieDetails();
    fetchReviews();
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      const response = await movieAPI.getById(id);
      setMovie(response.data.movie || response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch movie details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getByMovie(id);
      setReviews(response.data.reviews || response.data.data);
    } catch (err) {
      console.error('Failed to fetch reviews');
    }
  };

  const handleVote = async () => {
    try {
      await movieAPI.vote(id);
      fetchMovieDetails();
      alert('Vote recorded successfully! 🎉');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to vote');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await reviewAPI.add({
        movie: id,
        rating: reviewData.rating,
        comment: reviewData.comment
      });
      
      setShowReviewForm(false);
      setReviewData({ rating: 5, comment: '' });
      fetchReviews();
      fetchMovieDetails();
      alert('Review added successfully! ⭐');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add review');
    } finally {
      setSubmitting(false);
    }
  };

  // 🔥 YouTube Helper Function 🔥
  const getYouTubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    return match ? match[1] : null;
  };

  // 🔥 YouTube Section with TWO Buttons 🔥
  const YouTubeSection = () => {
    const [videoType, setVideoType] = useState('trailer');
    
    const trailerId = getYouTubeId(movie?.trailerUrl);
    const movieId = getYouTubeId(movie?.fullMovieUrl);
    
    // Don't show if no URLs
    if (!trailerId && !movieId) return null;

    const currentVideoId = videoType === 'trailer' ? trailerId : movieId;
    
    // Fallback: if selected type has no video, use the available one
    if (!currentVideoId) {
      if (trailerId) return <YouTubeSectionContent videoId={trailerId} title="Trailer" />;
      if (movieId) return <YouTubeSectionContent videoId={movieId} title="Full Movie" />;
      return null;
    }

    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-4">🎬 Watch</h3>
        
        {/* Two Buttons */}
        <div className="flex gap-4 mb-6">
          {trailerId && (
            <button
              onClick={() => setVideoType('trailer')}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition duration-300 ${
                videoType === 'trailer'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              🎬 Trailer
            </button>
          )}
          
          {movieId && (
            <button
              onClick={() => setVideoType('movie')}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition duration-300 ${
                videoType === 'movie'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              🎥 Full Movie
            </button>
          )}
        </div>

        {/* Video Player */}
        <YouTubeSectionContent 
          videoId={currentVideoId} 
          title={videoType === 'trailer' ? 'Movie Trailer' : 'Full Movie'} 
        />
      </div>
    );
  };

  // Helper component for video player
  const YouTubeSectionContent = ({ videoId, title }) => (
    <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-lg bg-black">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`}
        title={title}
        className="absolute top-0 left-0 w-full h-full"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-gray-600">Loading movie details...</p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error || 'Movie not found'}</p>
          <button
            onClick={() => navigate('/movies')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
          >
            Back to Movies
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Movie Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate('/movies')}
            className="text-white mb-4 hover:underline"
          >
            ← Back to Movies
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">{movie.title}</h1>
          <p className="text-purple-100">{movie.director} • {movie.releaseYear}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Poster & Stats */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <img
                src={movie.posterUrl || 'https://via.placeholder.com/300x450?text=No+Image'}
                alt={movie.title}
                className="w-full h-96 object-cover"
              />
              <div className="p-6">
                {/* Stats */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Rating</span>
                    <div className="flex items-center space-x-1">
                      <span className="text-yellow-500">⭐</span>
                      <span className="font-bold text-gray-800">
                        {movie.averageRating?.toFixed(1) || '0.0'}/5
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Votes</span>
                    <span className="font-bold text-purple-600">{movie.totalVotes || 0}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Reviews</span>
                    <span className="font-bold text-purple-600">{movie.totalReviews || 0}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-semibold text-gray-800">{movie.duration}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Genre</span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      {movie.genre}
                    </span>
                  </div>
                </div>

                {/* Vote Button */}
                <button
                  onClick={handleVote}
                  className="w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-300"
                >
                  🗳️ Vote for this Movie
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Details, Video & Reviews */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Movie Details */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">About the Movie</h2>
              <p className="text-gray-700 mb-4">{movie.description}</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Director</p>
                  <p className="font-semibold text-gray-800">{movie.director}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Release Year</p>
                  <p className="font-semibold text-gray-800">{movie.releaseYear}</p>
                </div>
              </div>

              {movie.cast && movie.cast.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">Cast</p>
                  <p className="text-gray-800">{movie.cast.join(', ')}</p>
                </div>
              )}
            </div>

            {/* 🔥 YouTube Section with TWO Buttons 🔥 */}
            {(movie.trailerUrl || movie.fullMovieUrl) && <YouTubeSection />}

            {/* Reviews Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Reviews ({reviews.length})</h2>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition duration-300"
                >
                  {showReviewForm ? 'Cancel' : 'Write a Review'}
                </button>
              </div>

              {/* Review Form */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="mb-8 bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Your Review</h3>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <select
                      value={reviewData.rating}
                      onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    >
                      {[5, 4, 3, 2, 1].map((num) => (
                        <option key={num} value={num}>
                          {num} Star{num > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Review
                    </label>
                    <textarea
                      value={reviewData.comment}
                      onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                      rows="4"
                      required
                      maxLength="500"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                      placeholder="Share your thoughts about this movie..."
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      {reviewData.comment.length}/500 characters
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition duration-300 disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-200 pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-800">{review.user?.name || 'Anonymous'}</span>
                          <div className="flex items-center space-x-1">
                            <span className="text-yellow-500">⭐</span>
                            <span className="font-semibold text-gray-700">{review.rating}/5</span>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;