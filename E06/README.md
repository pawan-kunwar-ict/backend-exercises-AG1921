# Exercise Set 6 - Authentication and Authorization with JSON Web Tokens

**AI assistance**: AI20% for guidance on password hashing, JWT implementation, and error handling.

## Task 1 - User registration with password hashing [4p]

Implemented user registration with password hashing using bcryptjs.

### Implementation:
- Created User model with name, email, and password fields
- Used Mongoose pre-save middleware to hash passwords
- Added validation for required fields and password confirmation
- Password is never returned in responses (select: false)

### Code (User Model):
```javascript
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', function(next) {
  if (!this.isModified('password')) return next();
  
  bcrypt.genSalt(10, (err, salt) => {
    if (err) return next(err);
    
    bcrypt.hash(this.password, salt, (err, hash) => {
      if (err) return next(err);
      this.password = hash;
      next();
    });
  });
});


Test Results
Successful Registration:
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
Response:
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "69ac376886614fe2aa4ba6bc",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-03-07T14:34:16.650Z"
  }
}
Validation Tests:

✅ Missing fields → Error message

✅ Password mismatch → Error message

✅ Password too short → Error message

✅ Email format validation → Error message
```
screenshot:
![output result](./screenshots/Task%201.png)



## Task 2 - Duplicate email validation [3p]

Enhanced the registration process to check for duplicate email addresses before saving a new user.

### Implementation:
Added duplicate email check in the registration route controller:
- Query the database to check if email already exists
- Return appropriate error message if duplicate found
- Prevent duplicate user creation

### Code:
```javascript
// Check for duplicate email
const existingUser = await User.findOne({ email });
if (existingUser) {
  return res.status(400).json({
    success: false,
    error: 'Email already registered. Please use a different email or login.'
  });
}

Test Results:
1. Attempting to register with an existing email:
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
Response:
{
  "success": false,
  "error": "Email already registered. Please use a different email or login."
}
2. Registering with a new email (should succeed):
POST /api/auth/register
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
Response:
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "67eb9f8a5d3c4a1b2c3d4e5f",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "createdAt": "2026-03-07T..."
  }
}
```
Screenshot:
![output result](./screenshots/Task%202.png)

Screenshot shows: Attempting to register with an existing email address and receiving the duplicate email error message.


## Task3 WT authentication and authorization [4p]

mplemented JWT-based authentication with login route and protected endpoints.

Implementation:
Created /login endpoint that validates credentials and returns JWT token

Used jsonwebtoken to generate tokens with user ID and email

Token expires in 7 days (configurable via .env)

Created protect middleware to verify tokens on protected routes

Public routes: GET /api/albums/public and GET /api/albums/:id

Protected routes: POST, PUT, DELETE /api/albums (require valid token)

Code (Login Route):
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new BadRequestError('Please provide email and password'));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new UnauthorizedError('Invalid credentials'));
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return next(new UnauthorizedError('Invalid credentials'));
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
});

code (Protect Middleware):
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      return next(new UnauthorizedError('Not authorized, token failed'));
    }
  }

  if (!token) {
    return next(new UnauthorizedError('Not authorized, no token'));
  }
};

Test Results:
Successful Login:
POST /api/auth/login
{
  "email": "kunwar@example.com",
  "password": "kunwar123"
}
Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5YWY0MGMwMWQwZTA0YzlhNTZiZTRiMyIsImVtYWlsIjoia3Vud2FyQGV4YW1wbGUuY29tIiwibmFtZSI6Ikt1bndhciIsImlhdCI6MTc3MzA5MzEzMiwiZXhwIjoxNzczNjk3OTMyfQ.ubmyyaUFxR1unDZQXZqueIv6oX_-eyQDR5SYEiH1HZs",
  "user": {
    "id": "69af40c01d0e04c9a56be4b3",
    "name": "Kunwar",
    "email": "kunwar@example.com"
  }
}
Protected Route Test (with token):
POST /api/albums
Headers: { "Authorization": "Bearer <token>" }
Body: { "artistName": "Test Artist", "albumTitle": "Test Album", "trackCount": 8, "releaseYear": 2023, "genre": "Rock" }
Response:
{
  "success": true,
  "album": {
    "artistName": "Test Artist",
    "albumTitle": "Test Album",
    "trackCount": 8,
    "releaseYear": 2023,
    "genre": "Rock",
    "_id": "65a1b2c3d4e5f67890abcdef",
    "__v": 0
  }
}
Validation Tests:

✅ Missing email/password → Error message

✅ Invalid credentials → 401 Unauthorized

✅ Protected route without token → 401 Unauthorized

✅ Protected route with invalid token → 401 Unauthorized

✅ Public route accessible without token → 200 OK


Screenshot:
![output results](./screenshots/Task3.png)

## Task 4 - Custom error handling [4p]

Created custom error classes that extend the base Error class with statusCode property for consistent error responses.

Implementation:
Created base AppError class extending Error with statusCode property

Extended with specific error classes for different HTTP status codes

Created error handler middleware to catch all errors and format responses

Consistent error response format across all endpoints

Added handling for Mongoose errors (validation, duplicate key, cast errors)

Code (Error Classes):

// Base custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Specific error classes
class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super(message, 400);
    this.name = 'BadRequestError';
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(message, 401);
    this.name = 'UnauthorizedError';
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
    this.name = 'ForbiddenError';
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflict with existing resource') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}
Code (Error Handler Middleware):
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log the error for debugging
  console.error('❌ Error:', {
    message: err.message,
    statusCode: error.statusCode,
    name: err.name
  });

  // Mongoose duplicate key error (11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    const message = `${field} already exists. Please use another value.`;
    error = new AppError(message, 409);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    error = new AppError(messages.join('. '), 400);
  }

  // Mongoose CastError (invalid ID)
  if (err.name === 'CastError') {
    const message = `Invalid ${err.path}: ${err.value}`;
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token. Please log in again.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Your token has expired. Please log in again.', 401);
  }

  // Send consistent error response
  res.status(error.statusCode).json({
    success: false,
    error: {
      message: error.message,
      statusCode: error.statusCode
    }
  });
};

export default errorHandler;
Test Results:
1. Bad Request (400) - Missing Fields:
POST /api/auth/register
{
  // Missing required fields
}
Response:
{
  "success": false,
  "error": {
    "message": "Please provide name, email, password and password confirmation",
    "statusCode": 400
  }
}
2. Conflict (409) - Duplicate Email:
POST /api/auth/register
{
  "name": "Another User",
  "email": "existing@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
Response:
{
  "success": false,
  "error": {
    "message": "Email already registered. Please use a different email or login.",
    "statusCode": 409
  }
}

3. Unauthorized (401) - Invalid Credentials:
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "wrongpassword"
}

Response:
{
  "success": false,
  "error": {
    "message": "Invalid credentials",
    "statusCode": 401
  }
}
4. Not Found (404) - Album Not Found:
GET /api/albums/invalidid
Response:
{
  "success": false,
  "error": {
    "message": "Album not found",
    "statusCode": 404
  }
}
Validation Tests:

✅ Missing fields → 400 Bad Request with custom message

✅ Duplicate email → 409 Conflict with custom message

✅ Invalid credentials → 401 Unauthorized with custom message

✅ Invalid MongoDB ID → 400 Bad Request with CastError handling

✅ Invalid JWT token → 401 Unauthorized with custom message

✅ Expired JWT token → 401 Unauthorized with custom message

screenshot
![output result](./screenshots/task4error.png)
Screenshot shows: 400 Bad Request error with custom error format including statusCode