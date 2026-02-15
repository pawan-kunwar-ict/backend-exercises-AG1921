const express = require('express');
const connectDB = require('./db');
const Album = require('./src/models/album.model');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect to MongoDB
connectDB();

// Test route
app.get('/', (req, res) => {
  res.send('Album Collection API');
});

// Create a new album
app.post('/albums', async (req, res) => {
  try {
    const album = new Album(req.body);
    const savedAlbum = await album.save();
    res.status(201).json(savedAlbum);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all albums
app.get('/albums', async (req, res) => {
  try {
    const albums = await Album.find();
    res.json(albums);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});