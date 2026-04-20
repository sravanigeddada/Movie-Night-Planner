import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventAPI, movieAPI } from '../services/api';
import EventCard from '../components/EventCard';

const MyEvents = () => {
  const [events, setEvents] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  const [formData, setFormData] = useState({
    movie: '',
    title: '',
    description: '',
    eventDate: '',
    eventTime: '',
    location: 'Online',  // 🔥 Always Online for watch parties
    maxAttendees: 50
  });
  const [creating, setCreating] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchMyEvents();
    fetchMovies();
  }, []);

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      const response = await eventAPI.getMyEvents();
      setEvents(response.data.events || response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your events');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovies = async () => {
    try {
      const response = await movieAPI.getAll();
      setMovies(response.data.movies || response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch movies');
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    
    // Validate movie selection
    if (!formData.movie) {
      alert('Please select a movie for your watch party! 🎬');
      return;
    }
    
    setCreating(true);
    
    try {
      await eventAPI.create(formData);
      alert('🎉 Live Watch Party created successfully!');
      setShowCreateForm(false);
      setFormData({
        movie: '',
        title: '',
        description: '',
        eventDate: '',
        eventTime: '',
        location: 'Online',
        maxAttendees: 50
      });
      fetchMyEvents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create event');
    } finally {
      setCreating(false);
    }
  };

  const organizedEvents = events.filter(e => e.organizer?._id === currentUser?._id);
  const attendingEvents = events.filter(e => 
    e.organizer?._id !== currentUser?._id && 
    e.attendees?.some(a => a.user?._id === currentUser?._id)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-white text-center mb-2">
                🌐 Live Online Watch Parties
              </h1>
              <p className="text-purple-100 text-center">
                Watch movies together • Live group chat • From anywhere
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-50 transition duration-300 flex items-center gap-2"
            >
              <span>🎬</span>
              {showCreateForm ? 'Cancel' : 'Create Watch Party'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Create Event Form */}
        {showCreateForm && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🎬</span>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Create Live Watch Party</h2>
                <p className="text-sm text-gray-500">Everyone watches together online with live chat</p>
              </div>
            </div>
            
            {/* Online Only Badge */}
            <div className="mb-6 bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🌐</span>
                <div>
                  <p className="font-semibold text-blue-800">100% Online Watch Party</p>
                  <p className="text-sm text-blue-600">
                    No physical meeting • Everyone joins from their own device • Live group chat included
                  </p>
                </div>
              </div>
            </div>
            
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Select Movie - REQUIRED */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🎬 Select Movie to Watch *
                  </label>
                  <select
                    value={formData.movie}
                    onChange={(e) => setFormData({...formData, movie: e.target.value})}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none bg-white"
                  >
                    <option value="">Choose a movie from your library...</option>
                    {movies.length === 0 ? (
                      <option disabled>No movies found. Add movies first in Admin Dashboard.</option>
                    ) : (
                      movies.map((movie) => (
                        <option key={movie._id} value={movie._id}>
                          {movie.title} ({movie.releaseYear}) • {movie.genre} • {movie.language}
                        </option>
                      ))
                    )}
                  </select>
                  {movies.length === 0 && (
                    <p className="text-sm text-orange-600 mt-2">
                      💡 Go to <Link to="/admin" className="underline font-medium">Admin Dashboard</Link> to add movies first.
                    </p>
                  )}
                </div>

                {/* Event Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Party Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                    placeholder="e.g., Spider-Man Weekend Watch Party"
                  />
                </div>

                {/* Event Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📅 Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({...formData, eventDate: e.target.value})}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>

                {/* Event Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🕐 Start Time *
                  </label>
                  <input
                    type="time"
                    value={formData.eventTime}
                    onChange={(e) => setFormData({...formData, eventTime: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>

                {/* Location - Hidden, Always Online */}
                <input type="hidden" name="location" value="Online" />

                {/* Max Attendees */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    👥 Max Viewers
                  </label>
                  <input
                    type="number"
                    value={formData.maxAttendees}
                    onChange={(e) => setFormData({...formData, maxAttendees: parseInt(e.target.value)})}
                    min="2"
                    max="500"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">How many people can join this watch party?</p>
                </div>
              </div>

              {/* Description with Guidelines */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📝 Party Description & Instructions
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows="4"
                  maxLength="500"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                  placeholder={`Example:
🎬 Join our Spider-Man live watch party!

📺 How to watch:
1. Open Spider-Man on your streaming service
2. Start at exactly 7:00 PM
3. Use the live chat to discuss!

💬 Features:
• Real-time group chat
• Share reactions & memes
• Discuss scenes as they happen

See you there! 🍿`}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {formData.description.length}/500 characters • Include watching instructions for guests
                </p>
              </div>

              {/* How It Works Info */}
              <div className="bg-gray-50 rounded-lg p-4 border">
                <p className="text-sm font-medium text-gray-700 mb-2">🔹 How Watch Parties Work:</p>
                <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                  <li>Create party & invite friends via event link</li>
                  <li>Everyone opens the same movie on their device</li>
                  <li>Start watching at the scheduled time</li>
                  <li>Chat live with the group while watching!</li>
                </ol>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={creating || movies.length === 0}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? (
                    <>
                      <span className="animate-spin">⏳</span> Creating...
                    </>
                  ) : (
                    <>
                      <span>🚀</span> Create Live Watch Party
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 rounded-lg transition duration-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading your watch parties...</p>
          </div>
        ) : (
          <>
            {/* Organized Events */}
            {organizedEvents.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">👑</span>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Watch Parties You Hosted ({organizedEvents.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {organizedEvents.map((event) => (
                    <EventCard key={event._id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Attending Events */}
            {attendingEvents.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">✅</span>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Parties You're Joining ({attendingEvents.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {attendingEvents.map((event) => (
                    <EventCard key={event._id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* No Events - Empty State */}
            {events.length === 0 && (
              <div className="text-center py-16 bg-white rounded-xl shadow-lg">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-gray-500 text-lg mb-2">No watch parties yet</p>
                <p className="text-gray-400 text-sm mb-6">Create your first live online movie event!</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition duration-300 flex items-center gap-2 mx-auto"
                >
                  <span>🎬</span> Create Your First Watch Party
                </button>
                <p className="text-xs text-gray-400 mt-4">
                  💡 Tip: Add movies in Admin Dashboard first to select from them
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyEvents;