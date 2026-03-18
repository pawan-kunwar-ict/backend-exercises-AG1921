import express from 'express';
import passport from 'passport';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { isNotAuthenticated, isAuthenticated } from '../middleware/authSession.js';
import { 
  BadRequestError, 
  ConflictError
} from '../utils/errorClasses.js';

const router = express.Router();

// ==================== REGISTER ROUTE ====================
// Manual password hashing - no pre-save hook needed
router.post('/register', isNotAuthenticated, async (req, res, next) => {
  try {
    const { name, email, password, passwordConfirm } = req.body;

    // Validation
    if (!name || !email || !password || !passwordConfirm) {
      return next(new BadRequestError('Please provide name, email, password and password confirmation'));
    }

    if (password !== passwordConfirm) {
      return next(new BadRequestError('Passwords do not match'));
    }

    if (password.length < 6) {
      return next(new BadRequestError('Password must be at least 6 characters long'));
    }

    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ConflictError('Email already registered. Please use a different email or login.'));
    }

    // MANUALLY HASH THE PASSWORD HERE (no pre-save hook)
    console.log('🔐 Manually hashing password for:', email);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('✅ Password hashed successfully');

    // Create User with already hashed password
    const user = await User.create({
      name,
      email,
      password: hashedPassword, // Store the already hashed password
      role: 'user' // Default role
    });

    // Success Response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    next(error);
  }
});

// ==================== LOGIN ROUTE ====================
// Uses bcrypt.compare directly instead of model method
router.post('/login', isNotAuthenticated, (req, res, next) => {
  passport.authenticate('local', async (err, user, info) => {
    if (err) {
      return next(err);
    }
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: info.message || 'Invalid credentials'
      });
    }
    
    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }
      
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

// ==================== LOGOUT ROUTE ====================
router.get('/logout', isAuthenticated, (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  });
});

// ==================== CHECK SESSION STATUS ====================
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

export default router;