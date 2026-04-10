## Exercise 08  Backend testing, deployment
AI assistance: AI20% (Used for guidance on Vitest configuration, test database setup, and debugging test issues)

Task 1 - Test database setup and GET endpoint testing [3p]
I set up a test database environment and wrote comprehensive tests for the GET /api/albums/public endpoint using Vitest and Supertest.

Dependencies Installed:
bash
npm install --save-dev vitest supertest
Test Database Configuration (.env.test):
text
MONGODB_URI=mongodb+srv://assignment_user:9805263318@cluster0.iqvs4r4.mongodb.net/assignment_db_test?retryWrites=true&w=majority
JWT_SECRET=test_jwt_secret_key
JWT_EXPIRES_IN=7d
SESSION_SECRET=test_session_secret_key
NODE_ENV=test
Test Data (tests/data.json):
json
{
  "albums": [
    {
      "artistName": "Test Artist 1",
      "albumTitle": "Test Album 1",
      "trackCount": 10,
      "releaseYear": 2020,
      "genre": "Rock"
    },
    {
      "artistName": "Test Artist 2",
      "albumTitle": "Test Album 2",
      "trackCount": 8,
      "releaseYear": 2021,
      "genre": "Pop"
    },
    {
      "artistName": "Test Artist 3",
      "albumTitle": "Test Album 3",
      "trackCount": 12,
      "releaseYear": 2019,
      "genre": "Jazz"
    },
    {
      "artistName": "Test Artist 4",
      "albumTitle": "Test Album 4",
      "trackCount": 6,
      "releaseYear": 2022,
      "genre": "Classical"
    },
    {
      "artistName": "Test Artist 5",
      "albumTitle": "Test Album 5",
      "trackCount": 15,
      "releaseYear": 2018,
      "genre": "Electronic"
    }
  ]
}
Test Setup (tests/setup.js):
javascript
import mongoose from 'mongoose';
import { config } from 'dotenv';
import Album from '../src/models/album.model.js';
import User from '../src/models/user.model.js';
import testData from './data.json' assert { type: 'json' };
import bcrypt from 'bcryptjs';

config({ path: '.env.test' });

let testUser = null;

beforeAll(async () => {
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri);
  console.log('✅ Connected to test database');
}, 30000);

beforeEach(async () => {
  await Album.deleteMany({});
  await User.deleteMany({});
  
  const hashedPassword = await bcrypt.hash('testpassword123', 10);
  testUser = await User.create({
    name: 'Test User',
    email: 'testuser@example.com',
    password: hashedPassword,
    role: 'user'
  });
  
  const albumsWithUser = testData.albums.map(album => ({
    ...album,
    createdBy: testUser._id
  }));
  
  await Album.insertMany(albumsWithUser);
}, 30000);

afterAll(async () => {
  await mongoose.connection.close();
});
GET Endpoint Tests (tests/albums.test.js):
javascript
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import app from '../app.js';
import testData from './data.json';
import './setup.js';

describe('GET /api/albums/public', () => {
  it('should return all albums from the database', async () => {
    const response = await request(app)
      .get('/api/albums/public')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(testData.albums.length);
    expect(response.body.albums.length).toBe(testData.albums.length);
  });

  it('should return albums with correct structure', async () => {
    const response = await request(app)
      .get('/api/albums/public')
      .expect(200);
    
    const album = response.body.albums[0];
    
    expect(album).toHaveProperty('artistName');
    expect(album).toHaveProperty('albumTitle');
    expect(album).toHaveProperty('trackCount');
    expect(album).toHaveProperty('releaseYear');
    expect(album).toHaveProperty('genre');
    expect(album).toHaveProperty('_id');
    expect(album).not.toHaveProperty('createdBy');
  });

  it('should handle pagination correctly', async () => {
    const limit = 3;
    const response = await request(app)
      .get(`/api/albums/public?limit=${limit}&page=1`)
      .expect(200);
    
    expect(response.body.count).toBe(limit);
    expect(response.body.albums.length).toBe(limit);
    expect(response.body.pagination).toBeDefined();
    expect(response.body.pagination.limit).toBe(limit);
    expect(response.body.pagination.page).toBe(1);
  });

  it('should filter albums by year', async () => {
    const year = 2020;
    const response = await request(app)
      .get(`/api/albums/public?year=${year}`)
      .expect(200);
    
    response.body.albums.forEach(album => {
      expect(album.releaseYear).toBe(year);
    });
  });

  it('should sort albums correctly', async () => {
    const response = await request(app)
      .get('/api/albums/public?sort=artistName')
      .expect(200);
    
    const albums = response.body.albums;
    
    for (let i = 0; i < albums.length - 1; i++) {
      expect(albums[i].artistName <= albums[i + 1].artistName).toBe(true);
    }
  });
});
Vitest Configuration (vitest.config.js):
javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
Package.json Scripts:
json
"scripts": {
  "test": "vitest",
  "test:watch": "vitest --watch",
  "test:coverage": "vitest --coverage"
}
Test Results:
All 5 tests passed successfully:

text
✓ tests/albums.test.js (5 tests)
  ✓ GET /api/albums/public
    ✓ should return all albums from the database
    ✓ should return albums with correct structure
    ✓ should handle pagination correctly
    ✓ should filter albums by year
    ✓ should sort albums correctly

Test Files  1 passed (1)
Tests       5 passed (5)
Start at    13:49:37
Duration    6.45s
Test Summary:
Test	Expected	Result
Return all albums	5 albums	✅
Album structure	Has all required fields	✅
Pagination with limit=3	Returns 3 albums	✅
Filter by year 2020	Only 2020 albums	✅
Sort by artist name	Alphabetical order	✅
createdBy field excluded	Not in response	✅
Screenshot:

![output result](./screenshots/Task%20%201.png)

Screenshot shows: All 5 GET endpoint tests passing successfully in the terminal using Vitest

Key Features Implemented:
✅ Separate test database (assignment_db_test) to avoid interfering with development data

✅ beforeEach() hook to reset and seed database before each test

✅ Test data with 5 sample albums in data.json

✅ Test user creation with hashed password for album ownership

✅ 5 comprehensive tests for the GET endpoint

✅ Vitest configuration with proper timeouts

✅ All tests passing with clean output





## Task 2 - POST endpoint testing [4p]
I Wrote comprehensive tests for the POST /api/albums route to ensure albums can be added successfully, verify album count increases, and validate error handling.

Test Implementation:
Added 5 new tests for the POST endpoint in tests/albums.test.js:

javascript
// ============ POST ENDPOINT TESTS ============
describe('POST /api/albums', () => {
  let agent;
  let testUser;
  let uniqueEmail;

  beforeEach(async () => {
    // Generate unique email for each test to avoid duplicate errors
    uniqueEmail = `testuser_${Date.now()}_${Math.random()}@example.com`;
    
    // Create a test user with unique email
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    testUser = await User.create({
      name: 'Test User',
      email: uniqueEmail,
      password: hashedPassword,
      role: 'user'
    });

    // Create a supertest agent to maintain session
    agent = request.agent(app);
    
    // Login to get session
    await agent
      .post('/api/auth/login')
      .send({
        email: uniqueEmail,
        password: 'testpassword123'
      });
  });

  it('should create a new album successfully', async () => {
    // Get initial album count
    const initialResponse = await agent.get('/api/albums/public');
    const initialCount = initialResponse.body.count;

    // Create new album
    const newAlbum = {
      artistName: 'New Test Artist',
      albumTitle: 'New Test Album',
      trackCount: 8,
      releaseYear: 2024,
      genre: 'Pop'
    };

    const postResponse = await agent
      .post('/api/albums')
      .send(newAlbum)
      .expect(201);

    // Check response
    expect(postResponse.body.success).toBe(true);
    expect(postResponse.body.message).toBe('Album created successfully');
    expect(postResponse.body.album).toMatchObject(newAlbum);
    expect(postResponse.body.album).toHaveProperty('_id');
    expect(postResponse.body.album).toHaveProperty('createdBy');

    // Verify album count increased by 1
    const finalResponse = await agent.get('/api/albums/public');
    expect(finalResponse.body.count).toBe(initialCount + 1);

    // Verify the new album exists in the database
    const albums = finalResponse.body.albums;
    const createdAlbum = albums.find(a => a.albumTitle === 'New Test Album');
    expect(createdAlbum).toBeDefined();
    expect(createdAlbum.artistName).toBe('New Test Artist');
  });

  it('should reject album creation with missing required fields', async () => {
    const invalidAlbum = {
      artistName: 'Incomplete Artist'
      // Missing albumTitle, trackCount, releaseYear, genre
    };

    const response = await agent
      .post('/api/albums')
      .send(invalidAlbum)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBeDefined();
  });

  it('should reject album creation with invalid data types', async () => {
    const invalidAlbum = {
      artistName: 'Invalid Artist',
      albumTitle: 'Invalid Album',
      trackCount: 'ten', // Should be number
      releaseYear: 2024,
      genre: 'Rock'
    };

    const response = await agent
      .post('/api/albums')
      .send(invalidAlbum)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBeDefined();
  });

  it('should reject album creation when not authenticated', async () => {
    // Create a new agent without logging in
    const unauthenticatedAgent = request.agent(app);

    const newAlbum = {
      artistName: 'Unauthorized Artist',
      albumTitle: 'Unauthorized Album',
      trackCount: 5,
      releaseYear: 2024,
      genre: 'Rock'
    };

    const response = await unauthenticatedAgent
      .post('/api/albums')
      .send(newAlbum)
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Please log in to access this resource');
  });

  it('should create multiple albums and verify count', async () => {
    // Get initial count
    const initialResponse = await agent.get('/api/albums/public');
    const initialCount = initialResponse.body.count;

    // Create 3 albums
    const albumsToCreate = [
      {
        artistName: 'Multi Artist 1',
        albumTitle: 'Multi Album 1',
        trackCount: 5,
        releaseYear: 2020,
        genre: 'Rock'
      },
      {
        artistName: 'Multi Artist 2',
        albumTitle: 'Multi Album 2',
        trackCount: 7,
        releaseYear: 2021,
        genre: 'Pop'
      },
      {
        artistName: 'Multi Artist 3',
        albumTitle: 'Multi Album 3',
        trackCount: 9,
        releaseYear: 2022,
        genre: 'Jazz'
      }
    ];

    for (const album of albumsToCreate) {
      const response = await agent
        .post('/api/albums')
        .send(album)
        .expect(201);
      
      expect(response.body.success).toBe(true);
    }

    // Verify count increased by 3
    const finalResponse = await agent.get('/api/albums/public');
    expect(finalResponse.body.count).toBe(initialCount + 3);

    // Verify all albums exist
    const albumTitles = finalResponse.body.albums.map(a => a.albumTitle);
    expect(albumTitles).toContain('Multi Album 1');
    expect(albumTitles).toContain('Multi Album 2');
    expect(albumTitles).toContain('Multi Album 3');
  });
});
Test Results:
All 10 tests (5 GET + 5 POST) passed successfully:

text
✓ tests/albums.test.js (10 tests)
  ✓ GET /api/albums/public (5)
    ✓ should return all albums from the database
    ✓ should return albums with correct structure
    ✓ should handle pagination correctly
    ✓ should filter albums by year
    ✓ should sort albums correctly
  ✓ POST /api/albums (5)
    ✓ should create a new album successfully
    ✓ should reject album creation with missing required fields
    ✓ should reject album creation with invalid data types
    ✓ should reject album creation when not authenticated
    ✓ should create multiple albums and verify count

Test Files  1 passed (1)
Tests       10 passed (10)
POST Endpoint Test Coverage:
Test	Expected Result	Status
Create new album successfully	201 Created, count +1	✅
Missing required fields	400 Bad Request	✅
Invalid data types	400 Bad Request	✅
Not authenticated	401 Unauthorized	✅
Create multiple albums	Count increases by 3	✅
Key Testing Techniques Used:
Unique email generation - Prevents duplicate key errors by using timestamp + random number

Supertest agents - Maintains session cookies across requests

BeforeEach hook - Creates fresh test user and logs in before each test

Count verification - Confirms album count increases correctly

Error case testing - Validates proper error responses for invalid inputs

Screenshot:
![output result](./screenshots/Task%202.png)
Screenshot shows: All 10 tests (5 GET + 5 POST) passing successfully


## Task 3 - DELETE endpoint testing [5p]
Wrote comprehensive tests for the DELETE /api/albums/:id route to verify successful deletion, error handling for non-existent albums, and authorization checks.

Test Implementation:
Added 6 tests for the DELETE endpoint in tests/albums.test.js:

javascript
// ============ DELETE ENDPOINT TESTS ============
describe('DELETE /api/albums/:id', () => {
  let agent;
  let testUser;
  let uniqueEmail;
  let testAlbum;

  beforeEach(async () => {
    uniqueEmail = `deleteuser_${Date.now()}_${Math.random()}@example.com`;
    
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    testUser = await User.create({
      name: 'Delete Test User',
      email: uniqueEmail,
      password: hashedPassword,
      role: 'user'
    });

    agent = request.agent(app);
    
    await agent
      .post('/api/auth/login')
      .send({
        email: uniqueEmail,
        password: 'testpassword123'
      });

    const newAlbum = {
      artistName: 'Album to Delete',
      albumTitle: 'Delete Test Album',
      trackCount: 7,
      releaseYear: 2023,
      genre: 'Rock'
    };

    const postResponse = await agent
      .post('/api/albums')
      .send(newAlbum)
      .expect(201);
    
    testAlbum = postResponse.body.album;
  });

  it('should successfully delete an album and verify count decreases', async () => {
    const initialResponse = await agent.get('/api/albums/public');
    const initialCount = initialResponse.body.count;

    const deleteResponse = await agent
      .delete(`/api/albums/${testAlbum._id}`)
      .expect(200);

    expect(deleteResponse.body.success).toBe(true);
    expect(deleteResponse.body.message).toBe('Album deleted successfully');

    const finalResponse = await agent.get('/api/albums/public');
    expect(finalResponse.body.count).toBe(initialCount - 1);

    const albumIds = finalResponse.body.albums.map(a => a._id);
    expect(albumIds).not.toContain(testAlbum._id);
  });

  it('should return 404 when trying to delete a non-existent album', async () => {
    const nonExistentId = '000000000000000000000000';

    const response = await agent
      .delete(`/api/albums/${nonExistentId}`)
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Album not found');
  });

  it('should reject deletion when not authenticated', async () => {
    const unauthenticatedAgent = request.agent(app);

    const response = await unauthenticatedAgent
      .delete(`/api/albums/${testAlbum._id}`)
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Please log in to access this resource');
  });

  it('should reject deletion when user does not own the album', async () => {
    const otherUserEmail = `otheruser_${Date.now()}_${Math.random()}@example.com`;
    const hashedPassword = await bcrypt.hash('otherpass123', 10);
    await User.create({
      name: 'Other User',
      email: otherUserEmail,
      password: hashedPassword,
      role: 'user'
    });

    const otherAgent = request.agent(app);
    await otherAgent
      .post('/api/auth/login')
      .send({
        email: otherUserEmail,
        password: 'otherpass123'
      });

    const response = await otherAgent
      .delete(`/api/albums/${testAlbum._id}`)
      .expect(403);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Access denied. You do not own this album.');
  });

  it('should allow admin to delete any album', async () => {
    const adminEmail = `admin_${Date.now()}_${Math.random()}@example.com`;
    const hashedPassword = await bcrypt.hash('adminpass123', 10);
    await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });

    const adminAgent = request.agent(app);
    await adminAgent
      .post('/api/auth/login')
      .send({
        email: adminEmail,
        password: 'adminpass123'
      });

    const deleteResponse = await adminAgent
      .delete(`/api/albums/${testAlbum._id}`)
      .expect(200);

    expect(deleteResponse.body.success).toBe(true);
    expect(deleteResponse.body.message).toBe('Album deleted successfully');
  });

  it('should return 400 when album ID is invalid format', async () => {
    const invalidId = 'not-a-valid-mongodb-id';

    const response = await agent
      .delete(`/api/albums/${invalidId}`)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBeDefined();
  });
});
DELETE Route Implementation (in app.js):
javascript
// Delete album (owner or admin only) - FIXED VERSION
app.delete('/api/albums/:id', isAuthenticated, async (req, res) => {
  try {
    // Try to find the album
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
    // Handle invalid ID format (CastError)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid album ID format'
      });
    }
    // Other errors
    res.status(500).json({ success: false, error: error.message });
  }
});
Test Results:
All 16 tests (5 GET + 5 POST + 6 DELETE) passed successfully:

text
✓ tests/albums.test.js (16 tests)
  ✓ GET /api/albums/public (5)
    ✓ should return all albums from the database
    ✓ should return albums with correct structure
    ✓ should handle pagination correctly
    ✓ should filter albums by year
    ✓ should sort albums correctly
  ✓ POST /api/albums (5)
    ✓ should create a new album successfully
    ✓ should reject album creation with missing required fields
    ✓ should reject album creation with invalid data types
    ✓ should reject album creation when not authenticated
    ✓ should create multiple albums and verify count
  ✓ DELETE /api/albums/:id (6)
    ✓ should successfully delete an album and verify count decreases
    ✓ should return 404 when trying to delete a non-existent album
    ✓ should reject deletion when not authenticated
    ✓ should reject deletion when user does not own the album
    ✓ should allow admin to delete any album
    ✓ should return 400 when album ID is invalid format

Test Files  1 passed (1)
Tests       16 passed (16)
DELETE Endpoint Test Coverage:
Test	Expected Result	Status
Successfully delete album	200 OK, count -1	✅
Delete non-existent album	404 Not Found	✅
Reject when not authenticated	401 Unauthorized	✅
Reject when user doesn't own album	403 Forbidden	✅
Admin can delete any album	200 OK	✅
Invalid ID format	400 Bad Request	✅
Key Testing Techniques Used:
Session maintenance - Using request.agent() to persist cookies across requests

Unique email generation - Prevents duplicate key errors

Album creation before deletion - Each test creates its own album to delete

Count verification - Confirms album count decreases by exactly 1

Authorization testing - Tests both user ownership and admin privileges

Error case testing - Validates 404, 401, 403, and 400 responses

Invalid ID format - Tests CastError handling with non-MongoDB ID strings

Error Handler Implementation (Fixed):
javascript
// Mongoose CastError (invalid ID)
if (err.name === 'CastError') {
  const message = `Invalid ${err.path}: ${err.value}`;
  error = new AppError(message, 400);
}
Screenshot:
![output results](./screenshots/Task%203.png)

Screenshot shows: All 16 tests (5 GET + 5 POST + 6 DELETE) passing successfully



## Task 4 - Application Deployment

The application was deployed to Render as a Node.js Web Service.

### Deployment configuration
- Platform: Render
- Root directory: `E08`
- Build command: `npm install`
- Start command: `npm start`

### Environment variables
The following environment variables were configured in Render:
- `NODE_ENV=production`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `SESSION_SECRET`

### Database
MongoDB Atlas was used as the production database. The connection string was added to Render through environment variables.

### Result
The application deployed successfully and is live at:

`https://e08-api-fmsu.onrender.com`

The logs confirmed:
- successful build
- MongoDB connection
- server startup
- live public URL

sucessfull output
![screenshot](./screenshots/Task%204.png)
