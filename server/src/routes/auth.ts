import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { database } from '../config/database';
import { User } from '../models/User';

const router = express.Router();

// Helper function to generate JWT
const generateToken = (userId: string, email: string): string => {
  return jwt.sign(
    { id: userId, email },
    process.env.JWT_SECRET || 'fallback-secret',
    { expiresIn: '24h' }
  );
};

// Helper function to format user response
const formatUserResponse = (user: any) => ({
  id: user._id.toString(),
  email: user.email,
  created_at: user.created_at
});

// Sign up
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = database.getDb();
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const newUser: User = {
      email,
      password_hash,
      created_at: new Date()
    };

    const result = await usersCollection.insertOne(newUser);
    const user = await usersCollection.findOne({ _id: result.insertedId });

    if (!user) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // Generate token
    const token = generateToken(user._id.toString(), user.email);
    const userResponse = formatUserResponse(user);

    res.status(201).json({
      data: {
        user: userResponse,
        session: {
          access_token: token,
          user: userResponse
        }
      },
      error: null
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Sign in
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = database.getDb();
    const usersCollection = db.collection('users');

    // Find user
    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id.toString(), user.email);
    const userResponse = formatUserResponse(user);

    res.json({
      data: {
        user: userResponse,
        session: {
          access_token: token,
          user: userResponse
        }
      },
      error: null
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/user', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.json({ data: { user: null }, error: null });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
    const db = database.getDb();
    const user = await db.collection('users').findOne({ _id: new ObjectId(decoded.id) });

    if (!user) {
      return res.json({ data: { user: null }, error: null });
    }

    res.json({
      data: { user: formatUserResponse(user) },
      error: null
    });
  } catch (error) {
    res.json({ data: { user: null }, error: null });
  }
});

// Sign out (client-side token removal, no server action needed)
router.post('/signout', (req, res) => {
  res.json({ error: null });
});

export default router;