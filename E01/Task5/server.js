import http from 'http';
import { getSystemInfo } from './system-utils.js';

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  // Set CORS headers for all responses
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  
  // Route handling
  if (req.url === '/api/system' && req.method === 'GET') {
    // System info endpoint
    const systemInfo = await getSystemInfo();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(systemInfo, null, 2));
    
  } else if (req.url === '/api/time' && req.method === 'GET') {
    // Time endpoint
    const now = new Date();
    const timeInfo = {
      iso: now.toISOString(),
      unix: Math.floor(now.getTime() / 1000),
      local: now.toLocaleString(),
      utc: now.toUTCString()
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(timeInfo, null, 2));
    
  } else if (req.url === '/' && req.method === 'GET') {
    // Home page - HTML with links
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Node.js System API</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          h1 { color: #333; }
          .endpoint { background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 5px; }
          a { color: #0066cc; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Node.js System Information API</h1>
        <p>Welcome to the system information API server.</p>
        
        <div class="endpoint">
          <h2>Available Endpoints:</h2>
          <ul>
            <li><a href="/api/system" target="_blank">/api/system</a> - Get system information (JSON)</li>
            <li><a href="/api/time" target="_blank">/api/time</a> - Get current time in multiple formats (JSON)</li>
          </ul>
        </div>
        
        <p>Use the links above to test the API endpoints.</p>
      </body>
      </html>
    `;
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
    
  } else {
    // 404 Not Found
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint not found' }, null, 2));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Endpoints:');
  console.log(`  http://localhost:${PORT}/`);
  console.log(`  http://localhost:${PORT}/api/system`);
  console.log(`  http://localhost:${PORT}/api/time`);
});