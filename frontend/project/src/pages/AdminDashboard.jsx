import { useState, useEffect } from 'react';
import { movieAPI } from '../services/api';
import MovieForm from '../components/admin/MovieForm';
import MovieTable from '../components/admin/MovieTable';

const AdminDashboard = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await movieAPI.getAll();
      setMovies(response.data.movies || response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch movies');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMovie = async (movieData) => {
    try {
      if (editingMovie) {
        await movieAPI.update(editingMovie._id, movieData);
        alert('Movie updated successfully! 🎉');
      } else {
        await movieAPI.add(movieData);
        alert('Movie added successfully! 🎉');
      }
      
      setShowForm(false);
      setEditingMovie(null);
      fetchMovies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save movie');
    }
  };

  const handleEdit = (movie) => {
    setEditingMovie(movie);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await movieAPI.delete(id);
        alert('Movie deleted successfully!');
        fetchMovies();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete movie');
      }
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingMovie(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-white text-center mb-2">
            👨‍💼 Admin Dashboard
          </h1>
          <p className="text-purple-100 text-center">
            Manage your movie library
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Add Movie Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition duration-300 flex items-center space-x-2"
          >
            <span>➕</span>
            <span>Add New Movie</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Movie Form */}
        {showForm && (
          <MovieForm
            movie={editingMovie}
            onSubmit={handleAddMovie}
            onCancel={cancelForm}
          />
        )}

        {/* Movies Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden p-6">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-gray-800">All Movies ({movies.length})</h2>
          </div>
          
          <MovieTable
            movies={movies}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;