import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3002;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// User data (in-memory for this example)
let users = [
  { "id": 1, "name": "Leslie Parks", "email": "leslie.parks@cityplanning.gov" },
  { "id": 2, "name": "Sherlock Holmes", "email": "sherlock@221b.co.uk" },
  { "id": 3, "name": "Michael Scott", "email": "worldsbestboss@dundermifflin.com" }
];

// Middleware
app.use(express.json()); // Parse JSON request bodies
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files

// Home route
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Express JSON & Static Files</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .api-info { background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <h1>Express JSON & Static Files Example</h1>
      <div class="api-info">
        <h2>API Endpoints:</h2>
        <ul>
          <li><strong>GET /api/users</strong> - Get all users (JSON)</li>
          <li><strong>POST /api/users</strong> - Add new user (JSON)</li>
          <li><strong>GET /</strong> - This page</li>
          <li><strong>Static files:</strong> Check /index.html</li>
        </ul>
        <p>Test the API using Postman or curl with JSON body.</p>
      </div>
      <p><a href="/index.html">Go to Static HTML Page</a></p>
    </body>
    </html>
  `);
});

// GET all users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// GET single user by ID
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// POST new user
app.post('/api/users', (req, res) => {
  const { name, email } = req.body;

  // Validation
  if (!name || !email) {
    return res.status(400).json({ 
      error: 'Name and email are required',
      received: req.body 
    });
  }

  // Create new user
  const newUser = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name,
    email
  };

  users.push(newUser);
  
  res.status(201).json({
    message: 'User created successfully',
    user: newUser
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('\nAvailable routes:');
  console.log(`  Home:              http://localhost:${PORT}/`);
  console.log(`  Static file:       http://localhost:${PORT}/index.html`);
  console.log(`  Get all users:     http://localhost:${PORT}/api/users`);
  console.log(`  Get user by ID:    http://localhost:${PORT}/api/users/1`);
  console.log(`  POST new user:     http://localhost:${PORT}/api/users (use Postman)`);
});