import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3007;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ALBUMS_FILE = path.join(__dirname, 'data', 'albums.json');

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Helper functions
async function loadAlbums() {
  try {
    const data = await fs.readFile(ALBUMS_FILE, 'utf8');
    return JSON.parse(data).albums;
  } catch (error) {
    return [];
  }
}

async function saveAlbums(albums) {
  try {
    const data = JSON.stringify({ albums }, null, 2);
    await fs.writeFile(ALBUMS_FILE, data, 'utf8');
    return true;
  } catch (error) {
    return false;
  }
}

// API Routes
app.get('/api/albums', async (req, res) => {
  try {
    const albums = await loadAlbums();
    res.json(albums);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load albums' });
  }
});

app.post('/api/albums', async (req, res) => {
  try {
    const { title, artist, year, genre } = req.body;
    
    if (!title || !artist || !year || !genre) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const albums = await loadAlbums();
    const newAlbum = {
      id: albums.length > 0 ? Math.max(...albums.map(a => a.id)) + 1 : 1,
      title,
      artist,
      year: parseInt(year),
      genre,
      tracks: 0
    };

    albums.push(newAlbum);
    await saveAlbums(albums);
    
    res.status(201).json(newAlbum);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create album' });
  }
});

app.delete('/api/albums/:id', async (req, res) => {
  try {
    const albumId = parseInt(req.params.id);
    const debug = req.query.debug;
    
    // Debug mode check (from Task 6)
    if (!debug || debug !== 'true') {
      return res.status(400).json({ 
        error: 'Debug mode required. Add ?debug=true' 
      });
    }

    const albums = await loadAlbums();
    const albumIndex = albums.findIndex(a => a.id === albumId);

    if (albumIndex === -1) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const deletedAlbum = albums[albumIndex];
    albums.splice(albumIndex, 1);
    await saveAlbums(albums);
    
    res.json({ 
      message: 'Album deleted successfully',
      album: deletedAlbum 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete album' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🎨 Frontend app running at http://localhost:${PORT}`);
  console.log('\n🎵 Features:');
  console.log('  • View all albums');
  console.log('  • Add new albums');
  console.log('  • Delete albums (with debug mode)');
  console.log('\n📁 Open in browser:');
  console.log(`  http://localhost:${PORT}/`);
});