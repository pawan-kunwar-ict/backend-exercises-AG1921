import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(
      'mongodb+srv://assignment_user:9805263318@cluster0.iqvs4r4.mongodb.net/albums_graphq1?retryWrites=true&w=majority'
    );
    console.log('MongoDB connected');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

export default connectDB;