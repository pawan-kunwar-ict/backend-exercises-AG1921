import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import mongoose from 'mongoose';

// IMPORTANT: Replace YOUR_PASSWORD with your actual password
const MONGODB_URI = 'mongodb+srv://assignment_user:9805263318@cluster0.iqvs4r4.mongodb.net/assignment_db?retryWrites=true&w=majority';

// Parse arguments
const argv = yargs(hideBin(process.argv))
  .command('add <firstname> <lastname>', 'Add a new name', (yargs) => {
    return yargs
      .positional('firstname', {
        describe: 'First name',
        type: 'string'
      })
      .positional('lastname', {
        describe: 'Last name',
        type: 'string'
      });
  })
  .help()
  .argv;

console.log('=== MongoDB CLI Application ===');
console.log('Mode:', argv._.length > 0 ? 'ADD' : 'LIST');

// Main function
const runApp = async () => {
  try {
    // 1. Connect to MongoDB
    console.log('\n1. 🔗 Connecting to MongoDB...');
    
    // Set connection timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Connection timeout after 10 seconds')), 10000);
    });
    
    await Promise.race([
      mongoose.connect(MONGODB_URI),
      timeoutPromise
    ]);
    
    console.log('   ✅ Connected successfully!');
    console.log('   Database:', mongoose.connection.db.databaseName);
    
    // 2. Define Todo model
    const todoSchema = new mongoose.Schema({
      description: String,
      completed: Boolean
    });
    
    const Todo = mongoose.model('Todo', todoSchema);
    
    // 3. Execute command
    if (argv._.includes('add') && argv.firstname && argv.lastname) {
      // ADD command
      console.log('\n2. 📝 ADDING NEW NAME');
      const fullName = `${argv.firstname} ${argv.lastname}`;
      console.log('   Name:', fullName);
      
      const newTodo = new Todo({
        description: `Name: ${fullName}`,
        completed: false
      });
      
      const savedTodo = await newTodo.save();
      console.log('   ✅ Saved successfully!');
      console.log('   ID:', savedTodo._id);
      console.log('   Description:', savedTodo.description);
      
    } else {
      // LIST command
      console.log('\n2. 📋 LISTING ALL ITEMS');
      
      const todos = await Todo.find({}).limit(20); // Limit to 20 items
      
      if (todos.length === 0) {
        console.log('   No items found in database.');
        console.log('\n   💡 Try adding a name:');
        console.log('   node mongodb_names.js add John Doe');
      } else {
        console.log(`   Found ${todos.length} item(s):\n`);
        
        todos.forEach((todo, index) => {
          const status = todo.completed ? '✓' : '○';
          console.log(`   ${index + 1}. ${status} ${todo.description}`);
        });
        
        console.log(`\n   Total: ${todos.length} item(s)`);
      }
    }
    
    // 4. Success
    console.log('\n3. 🎉 Operation completed successfully!');
    
  } catch (error) {
    // 5. Error handling
    console.error('\n❌ ERROR:', error.message);
    
    if (error.message.includes('timeout')) {
      console.log('   Check your internet connection and MongoDB Atlas settings.');
    } else if (error.message.includes('auth')) {
      console.log('   Authentication failed. Check your username and password.');
    } else if (error.message.includes('ENOTFOUND')) {
      console.log('   Cannot connect to MongoDB Atlas. Check your connection string.');
    }
    
    console.log('\n   🔧 Troubleshooting tips:');
    console.log('   1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('   2. Verify your password in the connection string');
    console.log('   3. Check if MongoDB Atlas cluster is running');
    
  } finally {
    // 6. Cleanup
    try {
      await mongoose.connection.close();
      console.log('\n🔌 Database connection closed');
    } catch (e) {
      // Ignore close errors
    }
    
    console.log('\n=== Application ended ===');
    process.exit(0);
  }
};

// Run the application
runApp();