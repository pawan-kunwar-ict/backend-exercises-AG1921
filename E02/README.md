
# Exercise set 02 - Express Framework Foundations


**AI assistance: AI20%** (for guidance on code structure, Express setup, and troubleshooting)

Example documentation file for the exercise set 02. This file should be updated with the completion of each task in the set and the link for this documentation should be submitted to Moodle.

**Use image links to include screenshots of your solutions.**

**The completion of each task (e.g. a request/response from an API client, console messages, screens from database admin software) should be made visible using screenshots.**

## Task 1

Set up Express.js server with basic routes.

**Code (app.js):
```javascript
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

Here is my Output Screenshots

```
![Task1 result](screenshots/task1-health.png)
![Task1 result](screenshots/task1-home.png)
![Task1 result](screenshots/task1-terminal.png)


## Task 2

I Created multiple routes with route parameters in Express, implementing a user API with error handling.

Code (app.js - main routes):
```javascript
import express from 'express';

const app = express();
const PORT = 3001;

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

// Get user by ID with error handling
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// Echo route - returns parameter in JSON format
app.get('/api/echo/:message', (req, res) => {
  res.json({
    originalMessage: req.params.message,
    echoedMessage: `You said: ${req.params.message}`,
    timestamp: new Date().toISOString()
  });
});

// Contact page - HTML response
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

```

Here's my Output 
![Home page](screenshots/task2-home.png)
![user by ID](screenshots/Task2-user%20by%20ID.png)
![users](screenshots/task2-users.png)
![Echo](screenshots/task2-Echo.png)
![contact](screenshots/task2-contact.png)

## Task 3

I Implemented JSON parsing middleware and static file serving in Express.js.

**Key features implemented:**
- `app.use(express.json())` - Middleware for parsing JSON request bodies
- `app.use(express.static('public'))` - Middleware for serving static files
- POST endpoint `/api/users` for adding new users with validation
- Interactive HTML frontend to test the API

**Code structure:**
```javascript
// Middleware setup
app.use(express.json()); // Parse JSON requests
app.use(express.static('public')); // Serve static files

// POST route with validation
app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }
  
  // Create and add new user
  const newUser = {
    id: Math.max(...users.map(u => u.id)) + 1,
    name,
    email
  };
  
  users.push(newUser);
  res.status(201).json({ message: 'User created', user: newUser });
});

```
Here is my output screenshots
![static file](screenshots/Task3-static%20file.png)
![get all users](screenshots/Task3-get%20all%20users.png)
![get user by id](screenshots/Task3-get%20all%20user%20by%20ID.png)
![post new user](screenshots/Task3-post%20new%20user.png)



## Task 4 - Compulsory Album API

I Built a complete CRUD API for a music album collection with persistent JSON file storage.

**Features implemented:**
- **CRUD operations:** GET, POST, PUT, DELETE
- **File-based storage:** `data/albums.json` for persistent data
- **Input validation:** Required fields and error handling
- **Proper HTTP status codes:** 200, 201, 400, 404, 500

**Code structure:**
```javascript
// Helper functions for file operations
async function loadAlbums() {
  const data = await fs.readFile(ALBUMS_FILE, 'utf8');
  return JSON.parse(data).albums;
}

async function saveAlbums(albums) {
  const data = JSON.stringify({ albums }, null, 2);
  await fs.writeFile(ALBUMS_FILE, data, 'utf8');
}

// CRUD endpoints
app.get('/albums', async (req, res) => { /* Get all albums */ });
app.get('/albums/:id', async (req, res) => { /* Get album by ID */ });
app.post('/albums', async (req, res) => { /* Create new album */ });
app.put('/albums/:id', async (req, res) => { /* Update album */ });
app.delete('/albums/:id', async (req, res) => { /* Delete album */ });

```
Here is the outputscreenshots
![API running](screenshots/Task4-album%20API%20running.png)
![delete output](screenshots/Task4-delete.png)
![post output](screenshots/Task4-post.png)
!![put output](screenshots/Task4-put.png)

![Task4 final](screenshots/Task4%20final.png)
![Task4 album-json](screenshots/Task4%20json.png)

## Task 5 - Express Router and Project Structure

I refactored the album API to use Express Router with modular architecture (MVC pattern).

**Project structure implemented:**

Task5/
├── app.js # Main application (sets up middleware and routes)
├── routes/ # Route definitions
│ └── albums.js # Album routes (maps URLs to controllers)
├── controllers/ # Business logic
│ └── albums.js # Album controllers (handles requests)
├── data/ # Data storage
│ └── albums.json # Album database
└── package.json # Project configuration


**Code organization:**

1. **routes/albums.js** - Route definitions:
```javascript
import express from 'express';
import * as albumController from '../controllers/albums.js';

const router = express.Router();
router.get('/', albumController.getAllAlbums);
router.get('/:id', albumController.getAlbumById);
router.post('/', albumController.createAlbum);
router.put('/:id', albumController.updateAlbum);
router.delete('/:id', albumController.deleteAlbum);

export default router;

and app.js - Main application

import express from 'express';
import albumRoutes from './routes/albums.js';

const app = express();
app.use(express.json());
app.use('/albums', albumRoutes); // Mount router at /albums path

app.get('/', (req, res) => {
  res.send('<html>...showing project structure...</html>');
});


```
and here's my output screenshots
![Task5 server runnning](screenshots/Task5%20server%20running.png)
![home page](screenshots/Task5%20home%20page.png)
![album1](screenshots/Task5%20album1.png)


## Task 6 - Middleware

I Implemented custom middleware for logging and debug mode protection.

**Middleware created:**
1. **Request Logger** - Logs all requests to console
2. **Debug Middleware** - DELETE requires `?debug=true` parameter

**Test results:**
-  DELETE without debug: Returns 400 error
-  DELETE with debug: Returns 200 success
-  All requests logged to terminal

**Screenshots:**


![DELETE Error without debug](screenshots/Task6delete%20error.png)
![DELETE Success with debug](screenshots/Task6%20delete%20sucess.png)
![Terminal logs](screenshots/Task%206%20terminal%20logs.png)
![Task 6 surver running](screenshots/Task6%20server%20running.png)

I Successfully implemented and tested middleware functionality.

## Task 7 - Frontend Integration

I Created a complete web interface to interact with the album API using HTML, CSS, and JavaScript.

**Features implemented:**
-  **Display albums** in a responsive grid layout
-  **Add new albums** through a form with validation
-  **Delete albums** with debug mode protection (from Task 6)
- 🔄**Real-time updates** without page refresh
-  **Responsive design** works on mobile and desktop

**Frontend structure:**
- `public/index.html` - Complete HTML interface with embedded CSS and JavaScript
- `app.js` - Express server with API endpoints and static file serving
- `data/albums.json` - Album database

**JavaScript features:**
```javascript
// Fetch API for all operations
async function loadAlbums() {
  const response = await fetch('/api/albums');
  const albums = await response.json();
  displayAlbums(albums);
}

// Add new album
async function addAlbum(albumData) {
  await fetch('/api/albums', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(albumData)
  });
}

// Delete with debug mode
async function deleteAlbum(id) {
  await fetch(`/api/albums/${id}?debug=true`, {
    method: 'DELETE'
  });
}


screenshots are
```
![Task7 fronted](screenshots/Task7%20fronted.png)
![Task7 add album](screenshots/Task7%20add%20album.png)
![Task7 delete album](screenshots/Task7%20delete%20album.png)


Technologies that i used are

HTML5 - Semantic structure

CSS3 - Styling and responsive design

JavaScript (ES6+) - Interactive functionality

Fetch API - HTTP requests to backend

Express.js - Server and API endpoints

JSON - Data storage and exchange format

at last, Successfully built a full-stack web application with a modern, interactive frontend that communicates with a RESTful backend API.