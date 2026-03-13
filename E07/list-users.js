import connectDB from './db.js';
import User from './src/models/user.model.js';

const listUsers = async () => {
  try {
    await connectDB();
    const users = await User.find({}).select('name email');
    console.log('Registered users:');
    console.log(users);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

listUsers();