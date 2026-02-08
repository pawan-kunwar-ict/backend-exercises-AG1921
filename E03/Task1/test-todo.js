import connectDB from './db.js';
import Todo from './models/Todo.js';

const testTodo = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to MongoDB');
    
    // Create a test todo
    const newTodo = await Todo.create({
      description: 'Test todo from VS Code',
      completed: false
    });
    
    console.log('✅ Created todo:', newTodo);
    
    // Count all todos
    const count = await Todo.countDocuments();
    console.log(`📊 Total todos in database: ${count}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testTodo();