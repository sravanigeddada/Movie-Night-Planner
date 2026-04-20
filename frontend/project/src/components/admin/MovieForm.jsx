import { useState, useEffect } from 'react';

const MovieForm = ({ movie, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    genre: 'Action',
    language: 'English',
    releaseYear: new Date().getFullYear(),
    duration: '',
    director: '',
    cast: '',
    posterUrl: '',
    trailerUrl: '',
    fullMovieUrl: ''
  });

  const [posterPreview, setPosterPreview] = useState('');
  const [posterError, setPosterError] = useState('');

  const genres = [
    'Action', 'Comedy', 'Drama', 'Horror', 
    'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Other'
  ];

  const languages = [
    'English', 'Spanish', 'French', 'German', 'Italian',
    'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam',
    'Bengali', 'Marathi', 'Punjabi', 'Gujarati',
    'Chinese', 'Japanese', 'Korean', 'Russian', 'Portuguese',
    'Arabic', 'Turkish', 'Dutch', 'Swedish', 'Other'
  ];

  useEffect(() => {
    if (movie) {
      setFormData({
        title: movie.title || '',
        description: movie.description || '',
        genre: movie.genre || 'Action',
        language: movie.language || 'English',
        releaseYear: movie.releaseYear || new Date().getFullYear(),
        duration: movie.duration || '',
        director: movie.director || '',
        cast: movie.cast?.join(', ') || '',
        posterUrl: movie.posterUrl || '',
        trailerUrl: movie.trailerUrl || '',
        fullMovieUrl: movie.fullMovieUrl || ''
      });
      setPosterPreview(movie.posterUrl || '');
    }
  }, [movie]);

  // Live poster preview when URL changes
  useEffect(() => {
    if (formData.posterUrl) {
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
      const hasValidExtension = imageExtensions.some(ext => 
        formData.posterUrl.toLowerCase().includes(ext)
      );
      
      if (hasValidExtension || formData.posterUrl.includes('image')) {
        setPosterPreview(formData.posterUrl);
        setPosterError('');
      } else {
        setPosterError('URL should point to an image file (.jpg, .png, etc.)');
      }
    } else {
      setPosterPreview('');
      setPosterError('');
    }
  }, [formData.posterUrl]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const movieData = {
      ...formData,
      cast: formData.cast.split(',').map(c => c.trim()).filter(c => c)
    };

    onSubmit(movieData);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {movie ? 'Edit Movie' : 'Add New Movie'}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Movie Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Enter movie title"
            />
          </div>

          {/* Genre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Genre *
            </label>
            <select
              name="genre"
              value={formData.genre}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            >
              {genres.map((genre) => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language *
            </label>
            <select
              name="language"
              value={formData.language}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          {/* Director */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Director *
            </label>
            <input
              type="text"
              name="director"
              value={formData.director}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Enter director name"
            />
          </div>

          {/* Release Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Release Year *
            </label>
            <input
              type="number"
              name="releaseYear"
              value={formData.releaseYear}
              onChange={handleInputChange}
              required
              min="1900"
              max={new Date().getFullYear() + 5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration *
            </label>
            <input
              type="text"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="e.g., 2h 30m"
            />
          </div>

          {/* Poster URL with Live Preview */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Poster URL *
            </label>
            <input
              type="url"
              name="posterUrl"
              value={formData.posterUrl}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="https://image.tmdb.org/t/p/w500/poster.jpg"
            />
            {posterError && (
              <p className="text-sm text-red-500 mt-1">{posterError}</p>
            )}
            
            {/* Live Poster Preview */}
            {posterPreview && !posterError && (
              <div className="mt-3">
                <p className="text-sm text-gray-500 mb-2">Preview:</p>
                <img
                  src={posterPreview}
                  alt="Poster preview"
                  className="w-32 h-48 object-cover rounded-lg shadow-md border-2 border-purple-200"
                  onError={() => setPosterError('Failed to load image. Check the URL.')}
                />
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows="4"
            maxLength="500"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none"
            placeholder="Enter movie description..."
          />
          <p className="text-sm text-gray-500 mt-1">
            {formData.description.length}/500 characters
          </p>
        </div>

        {/* Cast */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cast (comma separated)
          </label>
          <input
            type="text"
            name="cast"
            value={formData.cast}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="Actor 1, Actor 2, Actor 3"
          />
        </div>

        {/* Trailer URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Trailer URL
          </label>
          <input
            type="url"
            name="trailerUrl"
            value={formData.trailerUrl}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>

        {/* Full Movie URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Movie URL (Optional)
          </label>
          <input
            type="url"
            name="fullMovieUrl"
            value={formData.fullMovieUrl}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="https://youtube.com/watch?v=..."
          />
          <p className="text-sm text-gray-500 mt-1">
            Add YouTube URL for full movie (if available)
          </p>
        </div>

        {/* Form Actions */}
        <div className="flex gap-4">
          <button
            type="submit"
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-300"
          >
            {movie ? 'Update Movie' : 'Add Movie'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 rounded-lg transition duration-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default MovieForm;