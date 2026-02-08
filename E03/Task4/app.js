import express from 'express';
import dotenv from 'dotenv';
import connectDB from './db.js';
import albumRoutes from './routes/albums.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to database
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/albums', albumRoutes);

// Home route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Album API with Mongoose</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 40px;
          line-height: 1.6;
        }
        h1 {
          color: #333;
          border-bottom: 2px solid #4CAF50;
          padding-bottom: 10px;
        }
        .endpoint {
          background: #f5f5f5;
          padding: 15px;
          margin: 10px 0;
          border-left: 4px solid #4CAF50;
        }
        .method {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 3px;
          font-weight: bold;
          margin-right: 10px;
        }
        .get { background: #4CAF50; color: white; }
        .post { background: #2196F3; color: white; }
        .put { background: #FF9800; color: white; }
        .delete { background: #F44336; color: white; }
      </style>
    </head>
    <body>
      <h1>🎵 Album API with Mongoose</h1>
      <p>Welcome to the refactored Album API using MongoDB and Mongoose!</p>
      
      <h2>📚 Available Endpoints:</h2>
      
      <div class="endpoint">
        <span class="method get">GET</span>
        <strong>/albums</strong> - Get all albums
      </div>
      
      <div class="endpoint">
        <span class="method get">GET</span>
        <strong>/albums/:id</strong> - Get single album by ID
      </div>
      
      <div class="endpoint">
        <span class="method post">POST</span>
        <strong>/albums</strong> - Create new album (JSON body)
      </div>
      
      <div class="endpoint">
        <span class="method put">PUT</span>
        <strong>/albums/:id</strong> - Update album (JSON body)
      </div>
      
      <div class="endpoint">
        <span class="method delete">DELETE</span>
        <strong>/albums/:id</strong> - Delete album
      </div>
      
      <h2>📝 Sample Album JSON:</h2>
      <pre>
{
  "title": "Album Title",
  "artist": "Artist Name",
  "year": 2024,
  "genre": "Rock",
  "tracks": 12
}
      </pre>
      
      <h2>🔧 Database:</h2>
      <p>This API uses MongoDB Atlas with Mongoose ODM.</p>
      <p>Connected to: ${process.env.MONGODB_URI ? '✅ MongoDB Atlas' : '❌ Not connected'}</p>
    </body>
    </html>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎵 Album API with Mongoose running on port ${PORT}`);
  console.log(`🌐 Homepage: http://localhost:${PORT}`);
  console.log(`📚 API Base: http://localhost:${PORT}/albums`);
});