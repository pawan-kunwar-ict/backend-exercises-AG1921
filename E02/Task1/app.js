import express from 'express';

const app = express();
const PORT = 3000;

// Home route
app.get('/', (req, res) => {
  res.send('<h1>Welcome to My Express Server!</h1><p>Created by Pawan Kunwar</p>');
});

// Health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    message: 'Server is running'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Available routes:');
  console.log(`  http://localhost:${PORT}/`);
  console.log(`  http://localhost:${PORT}/health`);
});