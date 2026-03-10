import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import { 
  BadRequestError, 
  UnauthorizedError, 
  ConflictError, 
  InternalServerError 
} from '../utils/errorClasses.js';

const router = express.Router();

// ==================== REGISTER ROUTE ====================
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, passwordConfirm } = req.body;

    // --- Validation with custom errors ---
    if (!name || !email || !password || !passwordConfirm) {
      return next(new BadRequestError('Please provide name, email, password and password confirmation'));
    }

    if (password !== passwordConfirm) {
      return next(new BadRequestError('Passwords do not match'));
    }

    if (password.length < 6) {
      return next(new BadRequestError('Password must be at least 6 characters long'));
    }

    // --- Check for existing user ---
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ConflictError('Email already registered. Please use a different email or login.'));
    }

    // --- Hash password ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // --- Create User ---
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // --- Success Response ---
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    next(error); // Pass any unexpected errors to error handler
  }
});

// ==================== LOGIN ROUTE ====================
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // --- Validation with custom errors ---
    if (!email || !password) {
      return next(new BadRequestError('Please provide email and password'));
    }

    // --- Find user ---
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new UnauthorizedError('Invalid credentials'));
    }

    // --- Compare password ---
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return next(new UnauthorizedError('Invalid credentials'));
    }

    // --- Generate JWT Token ---
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // --- Success Response ---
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
    next(error); // Pass any unexpected errors to error handler
  }
});

export default router;