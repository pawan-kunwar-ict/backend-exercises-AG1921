import connectDB from './db.js';
import User from './src/models/user.model.js';
import Album from './src/models/album.model.js';

const cleanup = async () => {
  try {
    await connectDB();
    
    // Delete all users
    const userResult = await User.deleteMany({});
    console.log(`✅ Deleted ${userResult.deletedCount} users`);
    
    // Delete all albums
    const albumResult = await Album.deleteMany({});
    console.log(`✅ Deleted ${albumResult.deletedCount} albums`);
    
    console.log('🎉 Database is now clean and fresh!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

cleanup();