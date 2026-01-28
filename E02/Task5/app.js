import express from 'express';
import albumRoutes from './routes/albums.js';

const app = express();
const PORT = 3005;

// Middleware
app.use(express.json());

// Routes
app.use('/albums', albumRoutes);

// Home route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Express Router Example</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .info { background: #f5f5f5; padding: 20px; border-radius: 5px; }
        pre { background: #fff; padding: 10px; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>Express Router Structure Example</h1>
      <div class="info">
        <h2>Project Structure:</h2>
        <pre>
Task5/
├── app.js                    # Main application
├── routes/                   # Route definitions
│   └── albums.js            # Album routes
├── controllers/              # Business logic
│   └── albums.js            # Album controllers
├── data/                    # Data storage
│   └── albums.json          # Database
└── package.json             # Project config
        </pre>
        
        <h2>Available Endpoints:</h2>
        <ul>
          <li><strong>GET /albums</strong> - Get all albums</li>
          <li><strong>GET /albums/:id</strong> - Get album by ID</li>
          <li><strong>POST /albums</strong> - Create new album</li>
          <li><strong>PUT /albums/:id</strong> - Update album</li>
          <li><strong>DELETE /albums/:id</strong> - Delete album</li>
        </ul>
        
        <p>Use Postman or browser console to test POST, PUT, DELETE requests.</p>
      </div>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Express Router app running at http://localhost:${PORT}`);
  console.log('\n📁 Project structure implemented:');
  console.log('  • app.js - Main application');
  console.log('  • routes/albums.js - Route definitions');
  console.log('  • controllers/albums.js - Business logic');
  console.log('  • data/albums.json - Data storage');
  console.log('\n🔗 Test endpoints:');
  console.log(`  GET    http://localhost:${PORT}/albums`);
  console.log(`  GET    http://localhost:${PORT}/albums/1`);
  console.log(`  POST   http://localhost:${PORT}/albums`);
});