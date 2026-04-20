import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MovieCard = ({ movie }) => {
  const { user } = useAuth();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 transform hover:-translate-y-2">
      {/* Movie Poster */}
      <div className="relative">
        <img
          src={movie.posterUrl || 'https://via.placeholder.com/300x450?text=No+Image'}
          alt={movie.title}
          className="w-full h-96 object-cover"
        />
        <div className="absolute top-4 right-4 bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
          {movie.genre}
        </div>
      </div>

      {/* Movie Info */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
          {movie.title}
        </h3>
        
        <p className="text-gray-600 text-sm mb-3">
          {movie.director} • {movie.releaseYear}
        </p>

        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
          {movie.description}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-1">
            <span className="text-yellow-500 text-lg">⭐</span>
            <span className="font-semibold text-gray-700">
              {movie.averageRating?.toFixed(1) || '0.0'}
            </span>
            <span className="text-gray-500 text-sm">
              ({movie.totalReviews || 0} reviews)
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-purple-600 text-lg">🗳️</span>
            <span className="font-semibold text-gray-700">
              {movie.totalVotes || 0}
            </span>
            <span className="text-gray-500 text-sm">votes</span>
          </div>
        </div>

        {/* Duration & Cast */}
        <div className="text-sm text-gray-600 mb-4">
          <p>⏱️ {movie.duration}</p>
          {movie.cast && movie.cast.length > 0 && (
            <p className="line-clamp-1 mt-1">
              🎭 {movie.cast.slice(0, 3).join(', ')}
              {movie.cast.length > 3 && '...'}
            </p>
          )}
        </div>

        {/* View Details Button */}
        <Link
          to={`/movies/${movie._id}`}
          className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center font-semibold py-2 rounded-lg transition duration-300"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default MovieCard;