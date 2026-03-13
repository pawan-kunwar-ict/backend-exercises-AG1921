import express from 'express';
import session from 'express-session';
import passport from './src/config/passport.js';
import connectDB from './db.js';
import Album from './src/models/album.model.js';
import User from './src/models/user.model.js';
import authRoutes from './src/routes/auth.routes.js';
import { isAuthenticated } from './src/middleware/authSession.js';
import { isAdmin } from './src/middleware/roleAuth.js';
import errorHandler from './src/middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'my_session_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Test route
app.get('/', (req, res) => {
  res.send('Album Collection API - Exercise Set 7 with Sessions and Roles');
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

// ============ PROTECTED ROUTES (require login) ============

// Create album (any authenticated user)
app.post('/api/albums', isAuthenticated, async (req, res) => {
  try {
    const albumData = {
      ...req.body,
      createdBy: req.user._id
    };
    const album = new Album(albumData);
    const savedAlbum = await album.save();
    res.status(201).json({ 
      success: true, 
      message: 'Album created successfully',
      album: savedAlbum 
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Update album (owner or admin only)
app.put('/api/albums/:id', isAuthenticated, async (req, res) => {
  try {
    const album = await Album.findById(req.params.id);
    
    if (!album) {
      return res.status(404).json({ success: false, error: 'Album not found' });
    }
    
    // Check if user is admin or owns the album
    if (req.user.role === 'admin' || album.createdBy.toString() === req.user._id.toString()) {
      const updatedAlbum = await Album.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true, runValidators: true }
      );
      return res.json({ 
        success: true, 
        message: 'Album updated successfully',
        album: updatedAlbum 
      });
    }
    
    return res.status(403).json({
      success: false,
      error: 'Access denied. You do not own this album.'
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Delete album (owner or admin only)
app.delete('/api/albums/:id', isAuthenticated, async (req, res) => {
  try {
    const album = await Album.findById(req.params.id);
    
    if (!album) {
      return res.status(404).json({ success: false, error: 'Album not found' });
    }
    
    // Check if user is admin or owns the album
    if (req.user.role === 'admin' || album.createdBy.toString() === req.user._id.toString()) {
      await Album.findByIdAndDelete(req.params.id);
      return res.json({ 
        success: true, 
        message: 'Album deleted successfully' 
      });
    }
    
    return res.status(403).json({
      success: false,
      error: 'Access denied. You do not own this album.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ ADMIN ONLY ROUTES ============

// Get all users (admin only)
app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user by ID (admin only)
app.get('/api/admin/users/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete user (admin only)
app.delete('/api/admin/users/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'Admin cannot delete their own account'
      });
    }
    
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    // Also delete all albums created by this user
    await Album.deleteMany({ createdBy: req.params.id });
    
    res.json({
      success: true,
      message: 'User and their albums deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all albums with user info (admin only)
app.get('/api/admin/albums', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const albums = await Album.find().populate('createdBy', 'name email role');
    res.json({
      success: true,
      count: albums.length,
      albums
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ MongoDB Connected Successfully`);
  console.log(`📝 Session-based auth routes:`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   - GET  http://localhost:${PORT}/api/auth/logout`);
  console.log(`   - GET  http://localhost:${PORT}/api/auth/status`);
  console.log(`📝 Album routes:`);
  console.log(`   - GET  http://localhost:${PORT}/api/albums/public (public)`);
  console.log(`   - GET  http://localhost:${PORT}/api/albums/:id (public)`);
  console.log(`   - POST http://localhost:${PORT}/api/albums (authenticated)`);
  console.log(`   - PUT  http://localhost:${PORT}/api/albums/:id (owner/admin)`);
  console.log(`   - DEL  http://localhost:${PORT}/api/albums/:id (owner/admin)`);
  console.log(`📝 Admin routes:`);
  console.log(`   - GET  http://localhost:${PORT}/api/admin/users (admin only)`);
  console.log(`   - GET  http://localhost:${PORT}/api/admin/users/:id (admin only)`);
  console.log(`   - DEL  http://localhost:${PORT}/api/admin/users/:id (admin only)`);
  console.log(`   - GET  http://localhost:${PORT}/api/admin/albums (admin only)`);
});