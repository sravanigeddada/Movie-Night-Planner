const MovieRow = ({ movie, onEdit, onDelete }) => {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div className="flex items-center">
          <img
            src={movie.posterUrl || 'https://via.placeholder.com/50x75?text=No+Image'}
            alt={movie.title}
            className="w-12 h-16 object-cover rounded mr-4"
          />
          <div>
            <p className="font-semibold text-gray-800">{movie.title}</p>
            <p className="text-sm text-gray-500">{movie.director}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
          {movie.genre}
        </span>
      </td>
      <td className="px-6 py-4 text-gray-600">{movie.releaseYear}</td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-1">
          <span className="text-yellow-500">⭐</span>
          <span className="font-semibold">{movie.averageRating?.toFixed(1) || '0.0'}</span>
        </div>
      </td>
      <td className="px-6 py-4 text-gray-600">{movie.totalVotes || 0}</td>
      <td className="px-6 py-4">
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(movie)}
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(movie._id)}
            className="text-red-600 hover:text-red-800 font-medium"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
};

export default MovieRow;