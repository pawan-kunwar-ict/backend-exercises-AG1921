## Exercise Set 7 - Persistent logins with sessions and cookies

AI assistance: AI20% (Used for guidance on Passport.js configuration, session management, and debugging authentication issues)

## Task 1 - Session-based authentication [7p]
I refactored the album collection app to use session-based authentication instead of JWT, implementing login/logout functionality with Passport.js.

Dependencies Installed:
npm install express-session passport passport-local

Code (Passport Configuration - src/config/passport.js):
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';

passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      const user = await User.findOne({ email }).select('+password');
      
      if (!user) {
        return done(null, false, { message: 'Invalid credentials' });
      }
      
      const isMatch = await bcrypt.compare(password, user.password);
      
      if (!isMatch) {
        return done(null, false, { message: 'Invalid credentials' });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

export default passport;

Code (Session Middleware - src/middleware/authSession.js):
export const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({
    success: false,
    error: 'Please log in to access this resource'
  });
};

export const isNotAuthenticated = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return next();
  }
  res.status(400).json({
    success: false,
    error: 'You are already logged in'
  });
};

Code (Session Configuration in app.js):
import session from 'express-session';
import passport from './src/config/passport.js';

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'my_session_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

Code (Login Route - src/routes/auth.routes.js):
router.post('/login', isNotAuthenticated, (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: info.message || 'Invalid credentials'
      });
    }
    
    req.logIn(user, (err) => {
      if (err) return next(err);
      
      return res.json({
        success: true,
        message: 'Logged in successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    });
  })(req, res, next);
});

router.get('/logout', isAuthenticated, (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  });
});

router.get('/status', isAuthenticated, (req, res) => {
  res.json({
    success: true,
    authenticated: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

API Endpoints Created:
Method	Endpoint	Description	Access
POST	/api/auth/register	Register new user	Public
POST	/api/auth/login	Login (creates session)	Public
GET	/api/auth/logout	Logout (destroys session)	Authenticated
GET	/api/auth/status	Check session status	Authenticated
GET	/api/albums/public	Get all albums	Public
GET	/api/albums/:id	Get single album	Public
POST	/api/albums	Create new album	Authenticated
PUT	/api/albums/:id	Update album	Authenticated
DELETE	/api/albums/:id	Delete album	Authenticated
Test Results:
1. Register User:

bash
POST /api/auth/register
{
  "name": "Session User",
  "email": "session@test.com",
  "password": "session123",
  "passwordConfirm": "session123"
}
2. Login (creates session):

bash
POST /api/auth/login
{
  "email": "session@test.com",
  "password": "session123"
}
3. Check Session Status:

bash
GET /api/auth/status
4. Create Album (Protected):

bash
POST /api/albums
{
  "artistName": "Session Artist",
  "albumTitle": "Session Album",
  "trackCount": 10,
  "releaseYear": 2023,
  "genre": "Rock"
}
5. Logout:

bash
GET /api/auth/logout
6. Try Creating Album After Logout (Should Fail):

bash
POST /api/albums

Screenshots:

![Register (Duplicate Email)](./screenshots/register.jpg)

![Login](./screenshots/Login.jpg)

![Session Status](./screenshots/check%20sesion%20status%203.jpg)

![Create Album](./screenshots/Album%204.jpg)

![Logout](./screenshots/Logout.jpg)

![After Logout (401 Unauthorized)](./screenshots/Try%20to%20create%20an%20album%20after%20logout.jpg)


Validation Tests Summary:
Test	Expected	Result
Register with existing email	409 Conflict	✅
Login with correct credentials	200 Success with user data	✅
Access session status after login	200 Success with user info	✅
Create album with valid session	201 Created	✅
Logout	200 Success	✅
Create album after logout	401 Unauthorized	✅
Access protected route without login	401 Unauthorized	✅
Environment Variables (.env):
text
MONGODB_URI=mongodb+srv://assignment_user:9805263318@cluster0.iqvs4r4.mongodb.net/assignment_db
JWT_SECRET=my_super_secret_key
JWT_EXPIRES_IN=7d
SESSION_SECRET=my_session_secret_key_change_this
Task 1 Status: ✅ Complete



## Task 2 - User roles and authorization [8p]

Implemented user roles (user and admin) with role-based access control and ownership verification for album resources.

Implementation:
User Roles:

Added role field to User model with enum ['user', 'admin'] and default 'user'

Admin users have full CRUD permissions on all resources

Regular users have restricted permissions based on ownership

Authorization Middleware:

isAdmin - Restricts access to admin users only

isOwnerOrAdmin - Checks if user owns the resource or is admin

Ownership Tracking:

Added createdBy field to Album schema referencing the User model

Automatically set when authenticated user creates an album

Code (User Model with Role):
javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});
Code (Album Model with Owner):
javascript
const albumSchema = new mongoose.Schema({
  artistName: { type: String, required: true },
  albumTitle: { type: String, required: true },
  trackCount: { type: Number, required: true },
  releaseYear: { type: Number, required: true },
  genre: { type: String, required: true },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });
Code (Authorization Middleware - src/middleware/roleAuth.js):
javascript
// Check if user is admin
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Please log in to access this resource'
    });
  }
  
  if (req.user.role === 'admin') {
    return next();
  }
  
  res.status(403).json({
    success: false,
    error: 'Access denied. Admin privileges required.'
  });
};
Protected Routes with Role Checks:
javascript
// Create album (any authenticated user)
app.post('/api/albums', isAuthenticated, async (req, res) => {
  const albumData = { ...req.body, createdBy: req.user._id };
  const album = new Album(albumData);
  await album.save();
  res.status(201).json({ success: true, album });
});

// Update album (owner or admin only)
app.put('/api/albums/:id', isAuthenticated, async (req, res) => {
  const album = await Album.findById(req.params.id);
  
  if (!album) return res.status(404).json({ error: 'Album not found' });
  
  // Check ownership
  if (req.user.role === 'admin' || album.createdBy.toString() === req.user._id.toString()) {
    const updatedAlbum = await Album.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json({ success: true, album: updatedAlbum });
  }
  
  return res.status(403).json({ error: 'Access denied. You do not own this album.' });
});

// Delete album (owner or admin only) - similar pattern
Admin Routes:
Method	Endpoint	Description
GET	/api/admin/users	List all users
GET	/api/admin/users/:id	Get specific user
DELETE	/api/admin/users/:id	Delete user and their albums
GET	/api/admin/albums	List all albums with user info
Test Results:
1. Regular User Registration:

bash
POST /api/auth/register
{
  "name": "Regular User",
  "email": "regular@test.com",
  "password": "regular123",
  "passwordConfirm": "regular123"
}
2. Regular User Login:

bash
POST /api/auth/login
{
  "email": "regular@test.com",
  "password": "regular123"
}
Response:

json
{
  "success": true,
  "message": "Logged in successfully",
  "user": {
    "id": "69b48cd6c35bd7488bbf1a2f",
    "name": "Regular User",
    "email": "regular@test.com",
    "role": "user"
  }
}
3. Regular User Creates Album:

bash
POST /api/albums
{
  "artistName": "Regular Artist",
  "albumTitle": "Regular Album",
  "trackCount": 8,
  "releaseYear": 2024,
  "genre": "Pop"
}
Response: 201 Created with album data and createdBy field

4. Regular User Attempts Admin Route (Should Fail):

bash
GET /api/admin/users
Response: 403 Forbidden

json
{
  "success": false,
  "error": "Access denied. Admin privileges required."
}
5. Promote User to Admin (MongoDB Update):

Changed user role from "user" to "admin" in MongoDB Atlas

6. Admin User Login:

bash
POST /api/auth/login
{
  "email": "regular@test.com",
  "password": "regular123"
}
Response: Role now shows "admin"

7. Admin Accesses Protected Route (Success):

bash
GET /api/admin/users
Response: 200 OK with list of all users

json
{
  "success": true,
  "count": 8,
  "users": [
    {
      "_id": "69b48cd6c35bd7488bbf1a2f",
      "name": "Regular User",
      "email": "regular@test.com",
      "role": "admin",
      "createdAt": "2026-03-13T22:16:54.362Z"
    },
    {
      "_id": "69b4839d41b3b6a69377cc60",
      "name": "Session User",
      "email": "session@test.com",
      "role": "user",
      "createdAt": "2026-03-13T21:37:33.962Z"
    }
    // ... more users
  ]
}
Screenshots:
![Regular User Registration](./screenshots/Task%202%20register.jpg)

![Regular User Login](./screenshots/Task%202%20login.jpg)

![Regular User Creates Album](./screenshots/Task%202%20album.jpg)

![Regular User Denied Admin Access](./screenshots/Task%202%20%20try%20to%20access%20the%20admin%20route.jpg)

![Admin User Successful Access](./screenshots/Admin%20login%20+%20successful%20admin%20route%20(200%20OK)%20.jpg)

Key Features Implemented:
✅ Role-based access control with user and admin roles

✅ Ownership verification for album modifications

✅ Admin-only routes for user management

✅ Cascade delete: removing a user also deletes their albums

✅ Admin self-deletion protection

✅ Consistent error responses with appropriate status codes

Task 2 Status: ✅ Complete



