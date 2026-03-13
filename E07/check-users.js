import connectDB from './db.js';
import User from './src/models/user.model.js';

const checkUsers = async () => {
  try {
    await connectDB();
    const users = await User.find({}).select('name email');
    console.log('📋 Registered users:');
    console.log('====================');
    if (users.length === 0) {
      console.log('No users found in database');
    } else {
      users.forEach((user, index) => {
        console.log(`${index + 1}. Name: ${user.name} | Email: ${user.email}`);
      });
    }
    console.log('====================');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkUsers();