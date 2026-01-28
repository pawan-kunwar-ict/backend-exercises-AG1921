import express from 'express';
import * as albumController from '../controllers/albums.js';
import { requireDebug } from '../middleware/debugMiddleware.js';

const router = express.Router();

// Apply debug middleware ONLY to DELETE route
router.delete('/:id', requireDebug, albumController.deleteAlbum);

// Other routes (no special middleware needed)
router.get('/', albumController.getAllAlbums);
router.get('/:id', albumController.getAlbumById);
router.post('/', albumController.createAlbum);

export default router;