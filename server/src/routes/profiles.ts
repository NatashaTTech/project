import express from 'express';
import { ObjectId } from 'mongodb';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { database } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { Profile } from '../models/User';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../public/uploads/profiles');
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: userId_timestamp.ext
    const userId = (req as AuthRequest).user?.id;
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${userId}_${timestamp}${ext}`);
  }
});

// File filter for images only
const fileFilter = (req: express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Helper function to format response
const formatResponse = (doc: any) => {
  if (!doc) return null;
  return {
    ...doc,
    id: doc._id.toString(),
    _id: undefined
  };
};

// Get profile by user ID
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = database.getDb();
    
    const profile = await db.collection('profiles').findOne({ user_id: userId });
    
    res.json({
      data: formatResponse(profile),
      error: null
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Create profile
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const profileData = req.body;
    const db = database.getDb();
    
    // Check if profile already exists
    const existingProfile = await db.collection('profiles').findOne({ user_id: profileData.user_id });
    if (existingProfile) {
      return res.status(400).json({ data: null, error: 'Profile already exists' });
    }
    
    const newProfile: Profile = {
      ...profileData,
      created_at: new Date()
    };
    
    const result = await db.collection('profiles').insertOne(newProfile);
    const profile = await db.collection('profiles').findOne({ _id: result.insertedId });
    
    res.status(201).json({
      data: formatResponse(profile),
      error: null
    });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Update profile
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const db = database.getDb();
    
    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ data: null, error: 'Invalid profile ID format' });
    }
    
    const result = await db.collection('profiles').updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ data: null, error: 'Profile not found' });
    }
    
    const updatedProfile = await db.collection('profiles').findOne({ _id: new ObjectId(id) });
    
    res.json({
      data: formatResponse(updatedProfile),
      error: null
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Upload profile image
router.post('/:id/upload-image', authenticateToken, upload.single('profileImage'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ data: null, error: 'No image file provided' });
    }
    
    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      // Clean up uploaded file if ID is invalid
      fs.unlinkSync(file.path);
      return res.status(400).json({ data: null, error: 'Invalid profile ID format' });
    }
    
    const db = database.getDb();
    
    // Check if profile exists and belongs to the user
    const profile = await db.collection('profiles').findOne({ _id: new ObjectId(id) });
    if (!profile) {
      // Clean up uploaded file if profile not found
      fs.unlinkSync(file.path);
      return res.status(404).json({ data: null, error: 'Profile not found' });
    }
    
    // Delete old profile image if it exists
    if (profile.profile_image_url) {
      const oldImagePath = path.join(__dirname, '../../public', profile.profile_image_url);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }
    
    // Update profile with new image URL
    const imageUrl = `/uploads/profiles/${file.filename}`;
    const result = await db.collection('profiles').updateOne(
      { _id: new ObjectId(id) },
      { $set: { profile_image_url: imageUrl } }
    );
    
    if (result.matchedCount === 0) {
      // Clean up uploaded file if update failed
      fs.unlinkSync(file.path);
      return res.status(404).json({ data: null, error: 'Profile not found' });
    }
    
    const updatedProfile = await db.collection('profiles').findOne({ _id: new ObjectId(id) });
    
    res.json({
      data: {
        profile: formatResponse(updatedProfile),
        imageUrl: imageUrl
      },
      error: null
    });
  } catch (error) {
    console.error('Upload image error:', error);
    
    // Clean up uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }
    
    if (error instanceof Error && error.message.includes('Only image files')) {
      res.status(400).json({ data: null, error: error.message });
    } else {
      res.status(500).json({ data: null, error: 'Internal server error' });
    }
  }
});

export default router;