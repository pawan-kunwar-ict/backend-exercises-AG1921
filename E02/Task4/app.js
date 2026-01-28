import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3003;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ALBUMS_FILE = path.join(__dirname, 'data', 'albums.json');

// Middleware
app.use(express.json());

// Helper function to read albums from file
async function loadAlbums() {
  try {
    const data = await fs.readFile(ALBUMS_FILE, 'utf8');
    return JSON.parse(data).albums;
  } catch (error) {
    console.error('Error loading albums:', error);
    return [];
  }
}

// Helper function to save albums to file
async function saveAlbums(albums) {
  try {
    const data = JSON.stringify({ albums }, null, 2);
    await fs.writeFile(ALBUMS_FILE, data, 'utf8');
    return true;
  } catch (error) {
    console.error('Error saving albums:', error);
    return false;
  }
}

// 1. GET all albums
app.get('/albums', async (req, res) => {
  try {
    const albums = await loadAlbums();
    res.json({
      count: albums.length,
      albums: albums
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load albums' });
  }
});

// 2. GET single album by ID
app.get('/albums/:id', async (req, res) => {
  try {
    const albums = await loadAlbums();
    const albumId = parseInt(req.params.id);
    const album = albums.find(a => a.id === albumId);

    if (!album) {
      return res.status(404).json({ error: 'Album not found' });
    }

    res.json(album);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load album' });
  }
});

// 3. POST new album
app.post('/albums', async (req, res) => {
  try {
    const { title, artist, year, genre, tracks } = req.body;
    
    // Validation
    if (!title || !artist || !year || !genre) {
      return res.status(400).json({ 
        error: 'Title, artist, year, and genre are required' 
      });
    }

    const albums = await loadAlbums();
    
    // Create new album
    const newAlbum = {
      id: albums.length > 0 ? Math.max(...albums.map(a => a.id)) + 1 : 1,
      title,
      artist,
      year: parseInt(year),
      genre,
      tracks: tracks ? parseInt(tracks) : 0
    };

    albums.push(newAlbum);
    const saved = await saveAlbums(albums);

    if (saved) {
      res.status(201).json({
        message: 'Album created successfully',
        album: newAlbum
      });
    } else {
      res.status(500).json({ error: 'Failed to save album' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to create album' });
  }
});

// 4. PUT update album
app.put('/albums/:id', async (req, res) => {
  try {
    const albumId = parseInt(req.params.id);
    const updates = req.body;
    
    const albums = await loadAlbums();
    const albumIndex = albums.findIndex(a => a.id === albumId);

    if (albumIndex === -1) {
      return res.status(404).json({ error: 'Album not found' });
    }

    // Update album fields
    const updatedAlbum = {
      ...albums[albumIndex],
      ...updates,
      id: albumId // Ensure ID doesn't change
    };

    albums[albumIndex] = updatedAlbum;
    const saved = await saveAlbums(albums);

    if (saved) {
      res.json({
        message: 'Album updated successfully',
        album: updatedAlbum
      });
    } else {
      res.status(500).json({ error: 'Failed to save album' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update album' });
  }
});

// 5. DELETE album
app.delete('/albums/:id', async (req, res) => {
  try {
    const albumId = parseInt(req.params.id);
    const albums = await loadAlbums();
    const albumIndex = albums.findIndex(a => a.id === albumId);

    if (albumIndex === -1) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const deletedAlbum = albums[albumIndex];
    albums.splice(albumIndex, 1);
    const saved = await saveAlbums(albums);

    if (saved) {
      res.json({
        message: 'Album deleted successfully',
        album: deletedAlbum
      });
    } else {
      res.status(500).json({ error: 'Failed to save after deletion' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete album' });
  }
});

// Home route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Album API</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .endpoint { background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>Music Album Collection API</h1>
      <p>Welcome to the album API. Use the following endpoints:</p>
      
      <div class="endpoint">
        <h3>Available Endpoints:</h3>
        <ul>
          <li><strong>GET /albums</strong> - Get all albums</li>
          <li><strong>GET /albums/:id</strong> - Get album by ID</li>
          <li><strong>POST /albums</strong> - Create new album (JSON body)</li>
          <li><strong>PUT /albums/:id</strong> - Update album (JSON body)</li>
          <li><strong>DELETE /albums/:id</strong> - Delete album</li>
        </ul>
      </div>
      
      <p>Use Postman or curl to test POST, PUT, and DELETE requests.</p>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`🎵 Album API running at http://localhost:${PORT}`);
  console.log('\n📋 Available endpoints:');
  console.log(`  GET    http://localhost:${PORT}/albums`);
  console.log(`  GET    http://localhost:${PORT}/albums/1`);
  console.log(`  POST   http://localhost:${PORT}/albums`);
  console.log(`  PUT    http://localhost:${PORT}/albums/1`);
  console.log(`  DELETE http://localhost:${PORT}/albums/1`);
  console.log('\n💡 Use Postman to test POST, PUT, and DELETE requests.');
});