import mongoose from 'mongoose';
import { config } from 'dotenv';
import Album from '../src/models/album.model.js';
import User from '../src/models/user.model.js';
import testData from './data.json' assert { type: 'json' };
import bcrypt from 'bcryptjs';

// Load test environment variables
config({ path: '.env.test' });

let testUser = null;

// Connect to test database before tests
beforeAll(async () => {
  try {
    const uri = process.env.MONGODB_URI;
    console.log('🔌 Connecting to test database...');
    await mongoose.connect(uri);
    console.log('✅ Connected to test database');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    throw error;
  }
}, 30000);

// Clear and seed database before each test
beforeEach(async () => {
  try {
    // Clear all collections
    await Album.deleteMany({});
    await User.deleteMany({});
    
    // Create a test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10);
    testUser = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: hashedPassword,
      role: 'user'
    });
    
    console.log('👤 Test user created with ID:', testUser._id);
    
    // Insert test albums with createdBy field
    const albumsWithUser = testData.albums.map(album => ({
      ...album,
      createdBy: testUser._id
    }));
    
    await Album.insertMany(albumsWithUser);
    console.log('📦 Test data seeded with', albumsWithUser.length, 'albums');
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    throw error;
  }
}, 30000);

// Close database connection after all tests
afterAll(async () => {
  try {
    await mongoose.connection.close();
    console.log('🔌 Disconnected from test database');
  } catch (error) {
    console.error('❌ Disconnection error:', error.message);
  }
}, 30000);

// Export test user for use in tests
export { testUser };