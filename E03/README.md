# Exercise Set 3 - MongoDB and Mongoose

**AI assistance**: AI20% for guidance on MongoDB setup, connection issues, and code structure

Example documentation file for exercise set 03. This file should be updated with the completion of each task in the set.

**Use image links to include screenshots of your solutions.**

## Task 1 - MongoDB Atlas setup 

I Created a free cluster in MongoDB Atlas following the instructions in the material.

### Screenshots:

**1. Cluster Dashboard:**
![Cluster Dashboard](screenshots/cluster-dashboard.png)

**2. Database User (assignment_user):**
![Database User](screenshots/database-user.png)

**3. Network Access:**
![Network Access](screenshots/network-access.png)

**4. Connection String:**
![Connection String](screenshots/connection-string.png)

### Connection Details:
- **Cluster**: Cluster0
- **Database**: assignment_db
- **Username**: assignment_user
- **Status**:  Connected successfully

### Files Created for Task 1:
- `.env` - Environment variables with MongoDB connection string
- `db.js` - Database connection module
- `models/Todo.js` - Mongoose Todo schema and model
- `test-todo.js` - Test script to verify MongoDB connection
- `README.md` - This documentation file

### Test Connection:
```bash
node test-todo.js

```

## Task 2 - Create database and collection 

Created a new database `assignment_db` with collection `todos` in MongoDB Atlas. Manually added sample todos through the MongoDB Atlas interface.

### Screenshot:

**1. Database Creation in MongoDB Atlas:**


**2. Collection Created (todos):**
![Todos Collection](/E03/screenshots/todos.png)


### Todo Data Structure:
```javascript
{
  description: String,      // Todo description or name
  completed: Boolean,       // Completion status
  _id: ObjectId,           // Auto-generated ID
  __v: Number              // Version key
}



## Task 3 - Develop CLI application to add and list names from MongoDB collection.


Code (mongodb_names.js - CLI Application):
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import connectDB from './db.js';
import Todo from './models/Todo.js';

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

const main = async () => {
  await connectDB();

  if (argv._.includes('add')) {
    // Add new name as a todo
    const fullName = `${argv.firstname} ${argv.lastname}`;
    const todo = await Todo.create({
      description: `Name: ${fullName}`,
      completed: false
    });
    console.log(` Added name: ${fullName}`);
  } else {
    // List all names (todos)
    const todos = await Todo.find({});
    if (todos.length === 0) {
      console.log('No names found in database.');
    } else {
      console.log('📋 Names in database:');
      todos.forEach(todo => {
        console.log(`- ${todo.description} (Completed: ${todo.completed})`);
      });
    }
  }
  
  process.exit(0);
};

main().catch(console.error);
```
Here's my Output Screenshot
 ![output ](screenshots/sucessfull%20output.png)
 
 ### Task4 CRUD Operations Tested:

** CREATE (POST):**
- Endpoint: `POST /albums`
- Created album: "Thriller" by Michael Jackson
- Status: 201 Created
- Data saved to MongoDB Atlas

** READ (GET):**
- Endpoint: `GET /albums`
- Returns all albums with count
- Endpoint: `GET /albums/:id`
- Returns specific album by ID

** UPDATE (PUT):**
- Endpoint: `PUT /albums/:id`
- Updated "Thriller" to "Thriller (25th Anniversary Edition)"
- Updated tracks from 9 to 10
- Status: 200 OK

** DELETE (DELETE):**
- Endpoint: `DELETE /albums/:id`
- Successfully deleted album
- Returns deleted album data
- Status: 200 OK

### MongoDB Atlas Integration:
- Database: `assignment_db`
- Collection: `albums`
- Schema validation through Mongoose
- Automatic `_id` generation
- Timestamp: `createdAt` field

### Screenshots Submitted:

![server running](screenshots/Album%20API%20running.png)
![output](screenshots/task4%20output.png)
![deleted](screenshots/deleted.png)
### Files Submitted for Task 4:
- `app.js` - Main Express application
- `db.js` - Database connection module
- `models/Album.js` - Mongoose Album schema
- `controllers/albums.js` - Album controller functions
- `routes/albums.js` - Express routes
- `.env` - Environment configuration
- `package.json` - Dependencies
