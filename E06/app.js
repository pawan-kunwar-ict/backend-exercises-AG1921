import express from 'express';
import connectDB from './db.js';
import Album from './src/models/album.model.js';
import authRoutes from './src/routes/auth.routes.js';
import { protect } from './src/middleware/auth.middleware.js';
import errorHandler from './src/middleware/errorHandler.js'; // ADD THIS

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect to MongoDB
connectDB();

// Test route
app.get('/', (req, res) => {
  res.send('Album Collection API - Exercise Set 6 with Authentication');
});

// Auth routes
app.use('/api/auth', authRoutes);

// ============ PUBLIC ROUTES ============
app.get('/api/albums/public', async (req, res) => {
  try {
    const { sort, year, fields, search, startYear, endYear, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    let sortOption = {};
    let selectOption = {};
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    if (year) filter.releaseYear = parseInt(year);
    
    if (startYear || endYear) {
      filter.releaseYear = {};
      if (startYear) filter.releaseYear.$gte = parseInt(startYear);
      if (endYear) filter.releaseYear.$lte = parseInt(endYear);
    }
    
    if (search) {
      filter.$or = [
        { artistName: { $regex: search, $options: 'i' } },
        { albumTitle: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (sort) {
      const sortFields = sort.split(',');
      sortFields.forEach(field => {
        if (field.startsWith('-')) {
          sortOption[field.substring(1)] = -1;
        } else {
          sortOption[field] = 1;
        }
      });
    } else {
      sortOption = { artistName: 1 };
    }
    
    if (fields) {
      const fieldList = fields.split(',');
      fieldList.forEach(field => {
        selectOption[field] = 1;
      });
    }
    
    const totalAlbums = await Album.countDocuments(filter);
    
    let query = Album.find(filter).sort(sortOption).skip(skip).limit(limitNum);
    if (fields) query = query.select(selectOption);
    
    const albums = await query;
    
    const totalPages = Math.ceil(totalAlbums / limitNum);
    
    res.json({
      success: true,
      count: albums.length,
      totalAlbums,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      },
      albums
    });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get a single album by ID
app.get('/api/albums/:id', async (req, res) => {
  try {
    const album = await Album.findById(req.params.id);
    if (!album) {
      return res.status(404).json({ success: false, error: 'Album not found' });
    }
    res.json({ success: true, album });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ PROTECTED ROUTES ============
app.post('/api/albums', protect, async (req, res) => {
  try {
    const album = new Album(req.body);
    const savedAlbum = await album.save();
    res.status(201).json({ success: true, album: savedAlbum });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.put('/api/albums/:id', protect, async (req, res) => {
  try {
    const album = await Album.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!album) {
      return res.status(404).json({ success: false, error: 'Album not found' });
    }
    res.json({ success: true, album });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.delete('/api/albums/:id', protect, async (req, res) => {
  try {
    const album = await Album.findByIdAndDelete(req.params.id);
    if (!album) {
      return res.status(404).json({ success: false, error: 'Album not found' });
    }
    res.json({ success: true, message: 'Album deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ ERROR HANDLER (ADD THIS BEFORE app.listen) ============
app.use(errorHandler);

// ============ START SERVER ============
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ MongoDB Connected Successfully`);
  console.log(`📝 Auth routes:`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
  console.log(`📝 Album routes:`);
  console.log(`   - GET  http://localhost:${PORT}/api/albums/public (public)`);
  console.log(`   - GET  http://localhost:${PORT}/api/albums/:id (public)`);
  console.log(`   - POST http://localhost:${PORT}/api/albums (protected)`);
  console.log(`   - PUT  http://localhost:${PORT}/api/albums/:id (protected)`);
  console.log(`   - DEL  http://localhost:${PORT}/api/albums/:id (protected)`);
});