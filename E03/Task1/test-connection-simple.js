import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb+srv://assignment_user:YOUR_PASSWORD@cluster0.iqvs4r4.mongodb.net/assignment_db?retryWrites=true&w=majority';

console.log('Testing connection...');

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected successfully!');
    console.log('Database name:', mongoose.connection.db.databaseName);
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  });

// Timeout after 10 seconds
setTimeout(() => {
  console.log('⏰ Connection timeout');
  process.exit(1);
}, 10000);