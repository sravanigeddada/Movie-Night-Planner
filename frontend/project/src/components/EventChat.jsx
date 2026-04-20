import { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../services/api';

const EventChat = ({ eventId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Fetch messages from backend
  const fetchMessages = async () => {
    try {
      const response = await messageAPI.getByEvent(eventId);
      setMessages(response.data.messages || response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  // Send new message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setLoading(true);
    try {
      await messageAPI.add({
        event: eventId,
        message: newMessage.trim()
      });
      setNewMessage('');
      await fetchMessages(); // Refresh immediately
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch on mount + auto-refresh every 3 seconds
  useEffect(() => {
    fetchMessages();
    
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [eventId]);

  // Scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Format time (HH:MM)
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Get user initial for avatar
  const getUserInitial = (name) => {
    return name?.charAt(0).toUpperCase() || 'U';
  };

  // Check if message is from current user
  const isMyMessage = (message) => {
    return message.user?._id === currentUser?._id;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg flex flex-col h-[500px]">
      {/* Chat Header */}
      <div className="px-4 py-3 border-b bg-purple-50 rounded-t-xl">
        <h3 className="font-bold text-gray-800">💬 Group Discussion</h3>
        <p className="text-sm text-gray-500">
          {messages.length} messages • Auto-updates every 3s
        </p>
      </div>

      {/* Messages Container */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {error && (
          <div className="bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p className="text-lg mb-2">🎬 No messages yet</p>
            <p className="text-sm">Be the first to start the discussion!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex ${isMyMessage(msg) ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-end gap-2 max-w-[80%] ${
                isMyMessage(msg) ? 'flex-row-reverse' : ''
              }`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                  isMyMessage(msg) ? 'bg-purple-600' : 'bg-gray-400'
                }`}>
                  {getUserInitial(msg.user?.name)}
                </div>

                {/* Message Bubble */}
                <div className={`px-4 py-2 rounded-2xl ${
                  isMyMessage(msg)
                    ? 'bg-purple-600 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}>
                  {/* Sender Name (only for others) */}
                  {!isMyMessage(msg) && (
                    <p className="text-xs font-semibold text-gray-600 mb-1">
                      {msg.user?.name || 'Anonymous'}
                    </p>
                  )}
                  
                  {/* Message Text */}
                  <p className="text-sm break-words">{msg.message}</p>
                  
                  {/* Timestamp */}
                  <p className={`text-xs mt-1 ${
                    isMyMessage(msg) ? 'text-purple-200' : 'text-gray-400'
                  }`}>
                    {formatTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={sendMessage} className="p-4 border-t bg-gray-50 rounded-b-xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            maxLength={500}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !newMessage.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-full font-medium transition duration-300 text-sm"
          >
            {loading ? '...' : 'Send'}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1 text-right">
          {newMessage.length}/500
        </p>
      </form>
    </div>
  );
};

export default EventChat;