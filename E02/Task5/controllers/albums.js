import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ALBUMS_FILE = path.join(__dirname, '..', 'data', 'albums.json');

// Helper functions
async function loadAlbums() {
  try {
    const data = await fs.readFile(ALBUMS_FILE, 'utf8');
    return JSON.parse(data).albums;
  } catch (error) {
    console.error('Error loading albums:', error);
    return [];
  }
}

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

// Controller functions
export async function getAllAlbums(req, res) {
  try {
    const albums = await loadAlbums();
    res.json({
      count: albums.length,
      albums: albums
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load albums' });
  }
}

export async function getAlbumById(req, res) {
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
}

export async function createAlbum(req, res) {
  try {
    const { title, artist, year, genre, tracks } = req.body;
    
    if (!title || !artist || !year || !genre) {
      return res.status(400).json({ 
        error: 'Title, artist, year, and genre are required' 
      });
    }

    const albums = await loadAlbums();
    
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
}

export async function updateAlbum(req, res) {
  try {
    const albumId = parseInt(req.params.id);
    const updates = req.body;
    
    const albums = await loadAlbums();
    const albumIndex = albums.findIndex(a => a.id === albumId);

    if (albumIndex === -1) {
      return res.status(404).json({ error: 'Album not found' });
    }

    const updatedAlbum = {
      ...albums[albumIndex],
      ...updates,
      id: albumId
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
}

export async function deleteAlbum(req, res) {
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
}