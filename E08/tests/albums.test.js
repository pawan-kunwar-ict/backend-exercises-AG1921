import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import app from '../app.js';
import User from '../src/models/user.model.js';
import testData from './data.json';
import bcrypt from 'bcryptjs';
import './setup.js';

// ============ GET ENDPOINT TESTS ============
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

// ============ POST ENDPOINT TESTS ============
describe('POST /api/albums', () => {
  let agent;
  let testUser;
  let uniqueEmail;

  beforeEach(async () => {
    // Generate unique email for each test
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

    expect(postResponse.body.success).toBe(true);
    expect(postResponse.body.message).toBe('Album created successfully');
    expect(postResponse.body.album).toMatchObject(newAlbum);
    expect(postResponse.body.album).toHaveProperty('_id');
    expect(postResponse.body.album).toHaveProperty('createdBy');

    // Verify album count increased by 1
    const finalResponse = await agent.get('/api/albums/public');
    expect(finalResponse.body.count).toBe(initialCount + 1);

    // Verify the new album exists
    const albums = finalResponse.body.albums;
    const createdAlbum = albums.find(a => a.albumTitle === 'New Test Album');
    expect(createdAlbum).toBeDefined();
    expect(createdAlbum.artistName).toBe('New Test Artist');
  });

  it('should reject album creation with missing required fields', async () => {
    const invalidAlbum = {
      artistName: 'Incomplete Artist'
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
      trackCount: 'ten',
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
    const initialResponse = await agent.get('/api/albums/public');
    const initialCount = initialResponse.body.count;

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

    const finalResponse = await agent.get('/api/albums/public');
    expect(finalResponse.body.count).toBe(initialCount + 3);

    const albumTitles = finalResponse.body.albums.map(a => a.albumTitle);
    expect(albumTitles).toContain('Multi Album 1');
    expect(albumTitles).toContain('Multi Album 2');
    expect(albumTitles).toContain('Multi Album 3');
  });
});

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