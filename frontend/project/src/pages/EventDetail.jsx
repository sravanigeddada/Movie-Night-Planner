import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventChat from '../components/EventChat';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);
  const [removingUserId, setRemovingUserId] = useState(null);
  
  // 🔥 NEW: Capacity editing state
  const [editingCapacity, setEditingCapacity] = useState(false);
  const [newMaxAttendees, setNewMaxAttendees] = useState(50);
  const [updatingCapacity, setUpdatingCapacity] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const response = await eventAPI.getById(id);
      setEvent(response.data.event || response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch event details');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async () => {
    setJoining(true);
    try {
      await eventAPI.join(id);
      alert('Successfully joined the event! 🎉');
      fetchEventDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join event');
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveEvent = async () => {
    if (window.confirm('Are you sure you want to leave this event?')) {
      try {
        await eventAPI.leave(id);
        alert('You have left the event.');
        fetchEventDetails();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to leave event');
      }
    }
  };

  // 🔥 Remove attendee function (organizer only)
  const handleRemoveAttendee = async (userIdToRemove, userName) => {
    if (window.confirm(`Remove ${userName} from this event?`)) {
      setRemovingUserId(userIdToRemove);
      try {
        const response = await eventAPI.removeAttendee(id, userIdToRemove);
        alert(`${userName} has been removed from the event.`);
        fetchEventDetails();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to remove attendee');
      } finally {
        setRemovingUserId(null);
      }
    }
  };

  // 🔥 NEW: Update capacity function (organizer only)
  const handleUpdateCapacity = async () => {
    if (newMaxAttendees < event.attendees?.length || 0) {
      alert(`Cannot set capacity below current attendees (${event.attendees?.length || 0})`);
      return;
    }

    setUpdatingCapacity(true);
    try {
      await eventAPI.update(id, { maxAttendees: newMaxAttendees });
      alert(`✅ Capacity updated to ${newMaxAttendees}!`);
      setEditingCapacity(false);
      fetchEventDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update capacity');
    } finally {
      setUpdatingCapacity(false);
    }
  };

  const isOrganizer = event?.organizer?._id === user?._id;
  const isAttending = event?.attendees?.some(a => a.user?._id === user?._id);
  const canChat = isOrganizer || isAttending;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-gray-600">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error || 'Event not found'}</p>
          <button
            onClick={() => navigate('/events')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate('/events')}
            className="text-white mb-4 hover:underline"
          >
            ← Back to Events
          </button>
          <h1 className="text-3xl font-bold text-white">{event.title}</h1>
          <p className="text-purple-100 mt-2">{event.movie?.title}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Event Details + Chat */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Event Info Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Event Details</h2>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  event.status === 'upcoming' ? 'bg-green-100 text-green-700' :
                  event.status === 'ongoing' ? 'bg-red-100 text-red-700 animate-pulse' :
                  event.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {event.status === 'ongoing' ? '🔴 LIVE' : event.status?.toUpperCase()}
                </span>
              </div>

              {event.description && (
                <p className="text-gray-700 mb-6">{event.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">📅 Date</p>
                  <p className="font-semibold text-gray-800">{formatDate(event.eventDate)}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">🕐 Time</p>
                  <p className="font-semibold text-gray-800">{event.eventTime}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">🌐 Platform</p>
                  <p className="font-semibold text-purple-700">Online Watch Party</p>
                  <p className="text-xs text-gray-500 mt-1">Join from anywhere</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">👥 Capacity</p>
                  <p className="font-semibold text-gray-800">{event.attendees?.length || 0}/{event.maxAttendees}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {event.maxAttendees - (event.attendees?.length || 0)} spots left
                  </p>
                </div>
              </div>

              {/* Organizer Info */}
              <div className="border-t pt-4">
                <p className="text-sm text-gray-500 mb-1">Organized by</p>
                <p className="font-semibold text-gray-800">{event.organizer?.name || 'Unknown'}</p>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex gap-4">
                {!isAttending && !isOrganizer && event.status === 'upcoming' && (
                  <button
                    onClick={handleJoinEvent}
                    disabled={joining}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-300 disabled:opacity-50"
                  >
                    {joining ? 'Joining...' : 'Join Event'}
                  </button>
                )}
                
                {isAttending && !isOrganizer && (
                  <button
                    onClick={handleLeaveEvent}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition duration-300"
                  >
                    Leave Event
                  </button>
                )}

                {isOrganizer && (
                  <div className="flex-1 bg-green-100 text-green-700 text-center font-semibold py-3 rounded-lg">
                    👑 You're the Organizer
                  </div>
                )}
              </div>
            </div>

            {/* 🔥 Enhanced Chat Section 🔥 */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              {canChat ? (
                <EventChat 
                  eventId={id} 
                  currentUser={user} 
                />
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-600 mb-4">Join this event to participate in the discussion</p>
                  <button
                    onClick={handleJoinEvent}
                    disabled={joining || event.status !== 'upcoming'}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition duration-300 disabled:opacity-50"
                  >
                    Join Event to Chat
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Attendees (Scrollable & Responsive) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-between">
                <span>👥 Attendees ({event.attendees?.length || 0})</span>
                <span className="text-xs text-gray-500">
                  {event.maxAttendees} max
                </span>
              </h2>
              
              {event.attendees?.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No attendees yet</p>
              ) : (
                // 🔥 Scrollable container for many users
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {/* Organizer */}
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border-2 border-purple-200">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        {event.organizer?.name?.charAt(0) || 'O'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{event.organizer?.name || 'Unknown'}</p>
                        <p className="text-xs text-purple-600 font-medium">👑 Organizer</p>
                      </div>
                    </div>
                  </div>

                  {/* Attendees */}
                  {event.attendees
                    .filter(a => a.user?._id !== event.organizer?._id)
                    .map((attendee) => (
                      <div 
                        key={attendee._id} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition group"
                      >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 font-bold flex-shrink-0">
                            {attendee.user?.name?.charAt(0) || 'A'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 truncate" title={attendee.user?.name}>
                              {attendee.user?.name || 'Anonymous'}
                            </p>
                            <p className="text-xs text-green-600 font-medium">
                              {attendee.status === 'confirmed' ? '✅ Confirmed' : '⏳ Pending'}
                            </p>
                          </div>
                        </div>
                        
                        {/* 🔥 Remove Button (Organizer Only) */}
                        {isOrganizer && attendee.user?._id !== user?._id && (
                          <button
                            onClick={() => handleRemoveAttendee(attendee.user?._id, attendee.user?.name)}
                            disabled={removingUserId === attendee.user?._id}
                            className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100 disabled:opacity-50 flex-shrink-0"
                            title="Remove from event"
                          >
                            {removingUserId === attendee.user?._id ? (
                              <span className="animate-spin text-sm">⏳</span>
                            ) : (
                              <span className="text-lg">🗑️</span>
                            )}
                          </button>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {/* Movie Info */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-bold text-gray-800 mb-3">🎬 Movie Info</h3>
                {event.movie && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Title:</span>
                      <span className="font-medium text-gray-800 truncate ml-2">{event.movie.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Genre:</span>
                      <span className="font-medium text-gray-800">{event.movie.genre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Year:</span>
                      <span className="font-medium text-gray-800">{event.movie.releaseYear}</span>
                    </div>
                    {event.movie.language && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Language:</span>
                        <span className="font-medium text-gray-800">{event.movie.language}</span>
                      </div>
                    )}
                    {event.movie.duration && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Duration:</span>
                        <span className="font-medium text-gray-800">{event.movie.duration}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 🔥 Capacity Management (Organizer Only) */}
              {isOrganizer && (
                <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border-2 border-purple-200">
                  <h3 className="font-bold text-purple-800 mb-3 flex items-center gap-2">
                    <span>⚙️</span> Manage Capacity
                  </h3>
                  
                  {!editingCapacity ? (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-700">Current Capacity:</span>
                        <span className="font-bold text-lg text-purple-700">{event.maxAttendees}</span>
                      </div>
                      <div className="mb-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all ${
                              event.attendees?.length >= event.maxAttendees 
                                ? 'bg-red-600' 
                                : 'bg-purple-600'
                            }`}
                            style={{ 
                              width: `${Math.min(((event.attendees?.length || 0) / event.maxAttendees) * 100, 100)}%` 
                            }}
                          ></div>
                        </div>
                        <p className="text-xs text-gray-600 mt-2">
                          {event.attendees?.length || 0} of {event.maxAttendees} spots filled
                          {event.attendees?.length >= event.maxAttendees && (
                            <span className="text-red-600 font-medium ml-1">⚠️ Full</span>
                          )}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setNewMaxAttendees(event.maxAttendees);
                          setEditingCapacity(true);
                        }}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition duration-300"
                      >
                        ✏️ Edit Capacity
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          New Max Capacity:
                        </label>
                        <input
                          type="number"
                          value={newMaxAttendees}
                          onChange={(e) => setNewMaxAttendees(parseInt(e.target.value) || 0)}
                          min={event.attendees?.length || 1}
                          max={500}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Min: {event.attendees?.length || 1} (current attendees) • Max: 500
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleUpdateCapacity}
                          disabled={updatingCapacity}
                          className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition duration-300"
                        >
                          {updatingCapacity ? '⏳ Saving...' : '✅ Save'}
                        </button>
                        <button
                          onClick={() => setEditingCapacity(false)}
                          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 rounded-lg transition duration-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Capacity Info (For Non-Organizers) */}
              {!isOrganizer && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-blue-800 font-medium">
                    📊 {event.attendees?.length || 0} of {event.maxAttendees} spots filled
                  </p>
                  <div className="mt-2 bg-blue-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.min(((event.attendees?.length || 0) / event.maxAttendees) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                  {event.attendees?.length >= event.maxAttendees && (
                    <p className="text-xs text-red-600 font-medium mt-2">
                      ⚠️ Event is full
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;