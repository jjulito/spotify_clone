const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    'https://jjulito.github.io',
    'http://localhost:3000'
  ],
  credentials: true
}));
app.use(express.json());

// Proxy for Deezer API - Search
app.get('/api/deezer/search', async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;

    const response = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=${limit}`);
    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Error searching Deezer' });
  }
});

// Proxy for Deezer API - Chart
app.get('/api/deezer/chart', async (req, res) => {
  try {
    const response = await fetch('https://api.deezer.com/chart/0/tracks?limit=20');
    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Error getting chart' });
  }
});

// Proxy for Deezer API - Search by Genre (NEW ENDPOINT)
app.get('/api/deezer/genre/:genre', async (req, res) => {
  try {
    const { genre } = req.params;
    const { limit = 10 } = req.query;

    const response = await fetch(`https://api.deezer.com/search?q=genre:"${encodeURIComponent(genre)}"&limit=${limit}`);
    const data = await response.json();

    res.json(data);
  } catch (error) {
    console.error('Genre proxy error:', error);
    res.status(500).json({ error: 'Error searching by genre in Deezer' });
  }
});

// Optional health route
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Spotify Clone Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Optional root route
app.get('/', (req, res) => {
  res.json({
    message: 'Spotify Clone Backend API',
    status: 'running',
    endpoints: {
      search: '/api/deezer/search?q=query',
      chart: '/api/deezer/chart',
      genre: '/api/deezer/genre/:genre',
      health: '/health'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});