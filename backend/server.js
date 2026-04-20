const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 🔥 ALL ROUTES 🔥
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/movies', require('./routes/movieRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/admin-management', require('./routes/adminManagementRoutes')); // ← ADD THIS

// Basic Test Route
app.get('/', (req, res) => {
  res.json({ 
    message: '🎬 Movie Night Planner API is Running!',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      movies: '/api/movies',
      reviews: '/api/reviews',
      events: '/api/events',
      messages: '/api/messages'
    }
  });
});

// Handle 404 for undefined routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});