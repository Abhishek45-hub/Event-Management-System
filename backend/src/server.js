require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  return res.status(200).json({
    message: 'Event Management Backend is running',
    apiBase: '/api',
    health: '/api/health',
  });
});

app.get('/api', (req, res) => {
  return res.status(200).json({
    message: 'Event Management API',
    routes: {
      auth: '/api/auth',
      events: '/api/events',
      admin: '/api/admin',
      health: '/api/health',
    },
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({ message: 'Server and database are healthy' });
  } catch (error) {
    return res.status(500).json({ message: 'Database connection failed', error: error.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  return res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
