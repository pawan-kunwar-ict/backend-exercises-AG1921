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
  res.send('Album Collection API - Exercise Set 5');
});

// Get all albums with sorting, filtering, search, field selection, and pagination
app.get('/albums', async (req, res) => {
  try {
    const { 
      sort, year, fields, search, startYear, endYear,
      page = 1, limit = 10 
    } = req.query;
    
    let filter = {};
    let sortOption = {};
    let selectOption = {};
    
    // Parse pagination parameters
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    
    // TASK 2: Handle single year filtering
    if (year) {
      filter.releaseYear = parseInt(year);
      console.log(`🎯 Filtering by year: ${year}`);
    }
    
    // TASK 5: Handle year range filtering
    if (startYear || endYear) {
      filter.releaseYear = {};
      
      if (startYear) {
        filter.releaseYear.$gte = parseInt(startYear);
        console.log(`📅 Start year: ${startYear}`);
      }
      
      if (endYear) {
        filter.releaseYear.$lte = parseInt(endYear);
        console.log(`📅 End year: ${endYear}`);
      }
    }
    
    // TASK 4: Handle search with regex
    if (search) {
      filter.$or = [
        { artistName: { $regex: search, $options: 'i' } },
        { albumTitle: { $regex: search, $options: 'i' } }
      ];
      console.log(`🔎 Searching for: "${search}"`);
    }
    
    // TASK 1: Handle sorting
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
    
    // TASK 3: Handle field selection
    if (fields) {
      const fieldList = fields.split(',');
      fieldList.forEach(field => {
        selectOption[field] = 1;
      });
      console.log(`🔍 Selecting fields: ${fields}`);
    }
    
    console.log('📊 Filter:', JSON.stringify(filter));
    console.log('📄 Pagination:', { page: pageNum, limit: limitNum, skip });
    
    // Get total count for pagination metadata
    const totalAlbums = await Album.countDocuments(filter);
    
    // Execute query with pagination
    let query = Album.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);
    
    if (fields) {
      query = query.select(selectOption);
    }
    
    const albums = await query;
    
    // Calculate pagination metadata
    const totalPages = Math.ceil(totalAlbums / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;
    
    // Build response
    const response = {
      success: true,
      count: albums.length,
      totalAlbums: totalAlbums,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: totalPages,
        hasNextPage: hasNextPage,
        hasPrevPage: hasPrevPage,
        nextPage: hasNextPage ? pageNum + 1 : null,
        prevPage: hasPrevPage ? pageNum - 1 : null
      },
      albums: albums
    };
    
    // Add filter info if used
    if (year) response.year = year;
    if (search) response.search = search;
    if (startYear || endYear) {
      response.yearRange = {
        start: startYear || 'any',
        end: endYear || 'any'
      };
    }
    if (sort) response.sort = sort;
    if (fields) response.fields = fields;
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Create a new album
app.post('/albums', async (req, res) => {
  try {
    const album = new Album(req.body);
    const savedAlbum = await album.save();
    console.log('✅ Album created:', savedAlbum.albumTitle);
    res.status(201).json({
      success: true,
      album: savedAlbum
    });
  } catch (error) {
    console.error('❌ Error creating album:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get a single album by ID
app.get('/albums/:id', async (req, res) => {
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
      album: album
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Update an album
app.put('/albums/:id', async (req, res) => {
  try {
    const album = await Album.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!album) {
      return res.status(404).json({ 
        success: false, 
        error: 'Album not found' 
      });
    }
    console.log('✅ Album updated:', album.albumTitle);
    res.json({
      success: true,
      album: album
    });
  } catch (error) {
    console.error('❌ Error updating album:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Delete an album
app.delete('/albums/:id', async (req, res) => {
  try {
    const album = await Album.findByIdAndDelete(req.params.id);
    if (!album) {
      return res.status(404).json({ 
        success: false, 
        error: 'Album not found' 
      });
    }
    console.log('✅ Album deleted:', album.albumTitle);
    res.json({
      success: true,
      message: 'Album deleted successfully',
      album: album
    });
  } catch (error) {
    console.error('❌ Error deleting album:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Try these endpoints:`);
  console.log(`   - GET  http://localhost:${PORT}/albums`);
  console.log(`   - GET  http://localhost:${PORT}/albums?page=1&limit=3`);
  console.log(`   - GET  http://localhost:${PORT}/albums?page=2&limit=3&sort=-releaseYear`);
  console.log(`   - GET  http://localhost:${PORT}/albums?startYear=1970&endYear=1980&sort=-releaseYear`);
  console.log(`   - POST http://localhost:${PORT}/albums (with JSON body)`);
});