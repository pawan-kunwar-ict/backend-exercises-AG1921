const mongoose = require('mongoose');
const connectDB = require('./db');
const Album = require('./src/models/album.model');

const cleanup = async () => {
    try {
        await connectDB();
        
        // Drop the collection completely
        await mongoose.connection.db.dropCollection('albums');
        console.log('✅ Albums collection dropped successfully');
        
        // Recreate the collection with indexes
        await Album.createIndexes();
        console.log('✅ Indexes recreated successfully');
        
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.connection.close();
    }
};

cleanup();