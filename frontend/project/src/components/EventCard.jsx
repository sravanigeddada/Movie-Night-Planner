import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EventCard = ({ event }) => {
  const { user } = useAuth();
  const isOrganizer = event.organizer?._id === user?._id;
  const isAttending = event.attendees?.some(a => a.user?._id === user?._id);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-green-100 text-green-700';
      case 'ongoing': return 'bg-red-100 text-red-700 animate-pulse';
      case 'completed': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-purple-100 text-purple-700';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300 transform hover:-translate-y-2">
      {/* Event Header with Movie Poster */}
      <div className="relative h-48">
        <img
          src={event.movie?.posterUrl || 'https://via.placeholder.com/400x200?text=No+Image'}
          alt={event.movie?.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        
        {/* 🔥 LIVE ONLINE & Group Chat Badges */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start gap-2">
          <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg animate-pulse">
            <span className="w-2 h-2 bg-white rounded-full"></span>
            🔴 LIVE ONLINE
          </span>
          <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
            💬 Chat
          </span>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-16 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)}`}>
            {event.status === 'ongoing' ? '🔴 LIVE NOW' : event.status?.toUpperCase()}
          </span>
        </div>

        {/* Movie Title Overlay */}
        <div className="absolute bottom-4 left-4 right-4">
          <h3 className="text-xl font-bold text-white line-clamp-1 drop-shadow-lg">
            {event.movie?.title || 'No Movie Selected'}
          </h3>
          {event.movie?.genre && (
            <p className="text-sm text-purple-200 mt-1">{event.movie.genre} • {event.movie.language}</p>
          )}
        </div>
      </div>

      {/* Event Details */}
      <div className="p-6">
        <h4 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">
          {event.title}
        </h4>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {event.description || 'Join our live online watch party!'}
        </p>

        {/* Event Info - Emphasize Online */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>🌐</span>
            <span className="font-medium text-purple-700">Online Watch Party</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>📅</span>
            <span>{formatDate(event.eventDate)}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>🕐</span>
            <span>{event.eventTime}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>💬</span>
            <span>Live Group Chat</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>👤</span>
            <span>{event.organizer?.name || 'Unknown'}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>👥</span>
            <span>{event.attendees?.length || 0}/{event.maxAttendees} viewers</span>
          </div>
        </div>

        {/* Attendance Status */}
        {isOrganizer && (
          <div className="mb-4 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium flex items-center gap-2">
            <span>👑</span> You're hosting this party
          </div>
        )}

        {isAttending && !isOrganizer && (
          <div className="mb-4 px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
            <span>✅</span> You're joining this party
          </div>
        )}

        {/* Online Watch Party Info */}
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-800 font-medium flex items-center gap-1">
            <span>🌐</span> Watch from anywhere • Chat live with the group
          </p>
        </div>

        {/* View Details Button */}
        <Link
          to={`/events/${event._id}`}
          className="block w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-center font-semibold py-2.5 rounded-lg transition duration-300 shadow-md hover:shadow-lg"
        >
          {event.status === 'ongoing' ? '🔴 Join Live Party' : '🎬 View Party Details'}
        </Link>
      </div>
    </div>
  );
};

export default EventCard;