import Album from '../models/Album.js';

// Get all albums
export const getAllAlbums = async (req, res) => {
  try {
    const albums = await Album.find({});
    res.json({
      success: true,
      count: albums.length,
      data: albums
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch albums'
    });
  }
};

// Get single album by ID
export const getAlbumById = async (req, res) => {
  try {
    const album = await Album.findById(req.params.id);
    
    if (!album) {
      return res.status(404).json({
        success: false,
        error: 'Album not found'
      });
    }
    
    res.json({
      success: true,
      data: album
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch album'
    });
  }
};

// Create new album
export const createAlbum = async (req, res) => {
  try {
    const album = await Album.create(req.body);
    
    res.status(201).json({
      success: true,
      message: 'Album created successfully',
      data: album
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create album'
    });
  }
};

// Update album
export const updateAlbum = async (req, res) => {
  try {
    const album = await Album.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    
    if (!album) {
      return res.status(404).json({
        success: false,
        error: 'Album not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Album updated successfully',
      data: album
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update album'
    });
  }
};

// Delete album
export const deleteAlbum = async (req, res) => {
  try {
    const album = await Album.findByIdAndDelete(req.params.id);
    
    if (!album) {
      return res.status(404).json({
        success: false,
        error: 'Album not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Album deleted successfully',
      data: album
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete album'
    });
  }
};