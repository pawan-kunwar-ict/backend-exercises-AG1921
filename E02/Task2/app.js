import express from 'express';

const app = express();
const PORT = 3001; // Different port to avoid conflict with Task1

// Sample user data
const users = [
  { "id": 1, "name": "Leslie Parks", "email": "leslie.parks@cityplanning.gov" },
  { "id": 2, "name": "Sherlock Holmes", "email": "sherlock@221b.co.uk" },
  { "id": 3, "name": "Michael Scott", "email": "worldsbestboss@dundermifflin.com" }
];

// Home route
app.get('/', (req, res) => {
  res.send('<h1>Express Routes Example</h1><p>Check out /api/users and other routes</p>');
});

// Get all users
app.get('/api/users', (req, res) => {
  res.json(users);
});

// Get user by ID
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// Echo route
app.get('/api/echo/:message', (req, res) => {
  res.json({
    originalMessage: req.params.message,
    echoedMessage: `You said: ${req.params.message}`,
    timestamp: new Date().toISOString()
  });
});

// Contact page
app.get('/contact', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Contact Us</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .contact-info { background: #f5f5f5; padding: 20px; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>Contact Information</h1>
      <div class="contact-info">
        <h2>Express Routes Example</h2>
        <p><strong>Developer:</strong> Pawan Kunwar</p>
        <p><strong>Course:</strong> Backend Programming</p>
        <p><strong>Email:</strong> AG1921@student.jamk.com</p>
        <p><strong>GitHub:</strong> github.com/yourusername</p>
      </div>
      <p><a href="/">Back to Home</a></p>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('\nAvailable routes:');
  console.log(`  Home:        http://localhost:${PORT}/`);
  console.log(`  All users:   http://localhost:${PORT}/api/users`);
  console.log(`  User by ID:  http://localhost:${PORT}/api/users/1`);
  console.log(`  Echo:        http://localhost:${PORT}/api/echo/hello`);
  console.log(`  Contact:     http://localhost:${PORT}/contact`);
});