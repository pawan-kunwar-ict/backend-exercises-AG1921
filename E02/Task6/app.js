import express from 'express';
import albumRoutes from './routes/albums.js';
import { requestLogger } from './middleware/logger.js';

const app = express();
const PORT = 3006;

// CORS middleware - allow requests from any origin
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Global middleware - logs ALL requests
app.use(requestLogger);

// JSON parsing middleware
app.use(express.json());

// Routes
app.use('/albums', albumRoutes);

// Home route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Express Middleware Example</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .middleware-info { background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .endpoint { margin: 10px 0; padding: 10px; background: white; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>Express Middleware Demo</h1>
      
      <div class="middleware-info">
        <h2>Middleware in Action:</h2>
        <div class="endpoint">
          <strong>Request Logger:</strong> Logs all requests to console (check terminal)
        </div>
        <div class="endpoint">
          <strong>Debug Middleware:</strong> DELETE requires ?debug=true parameter
        </div>
      </div>
      
      <h2>Test Endpoints:</h2>
      <ul>
        <li><a href="/albums">GET /albums</a> - Get all albums (logged)</li>
        <li><a href="/albums/1">GET /albums/1</a> - Get album by ID (logged)</li>
        <li><a href="delete-test.html">DELETE Test Page</a> - Test DELETE endpoints</li>
      </ul>
      
      <p>Check terminal to see request logging in action!</p>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`🔧 Middleware Demo running at http://localhost:${PORT}`);
  console.log('\n📝 Middleware Active:');
  console.log('  • requestLogger - Logs all requests to console');
  console.log('  • requireDebug - Protects DELETE routes');
  console.log('\n🔗 Test DELETE endpoints:');
  console.log(`  DELETE http://localhost:${PORT}/albums/2?debug=true (will work)`);
  console.log(`  DELETE http://localhost:${PORT}/albums/2 (will fail - 400 error)`);
  console.log('\n👀 Watch the terminal for request logs!');
});