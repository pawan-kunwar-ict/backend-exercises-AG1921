import express from 'express';
import {
  getAllAlbums,
  getAlbumById,
  createAlbum,
  updateAlbum,
  deleteAlbum
} from '../controllers/albums.js';

const router = express.Router();

// GET /albums - Get all albums
router.get('/', getAllAlbums);

// GET /albums/:id - Get single album
router.get('/:id', getAlbumById);

// POST /albums - Create new album
router.post('/', createAlbum);

// PUT /albums/:id - Update album
router.put('/:id', updateAlbum);

// DELETE /albums/:id - Delete album
router.delete('/:id', deleteAlbum);

export default router;