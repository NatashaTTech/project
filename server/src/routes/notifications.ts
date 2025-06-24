import express from 'express';
import { ObjectId } from 'mongodb';
import { database } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { Notification } from '../models/User';

const router = express.Router();

// Helper function to format response
const formatResponse = (doc: any) => {
  if (!doc) return null;
  return {
    ...doc,
    id: doc._id.toString(),
    _id: undefined
  };
};

// Helper function to create notification
export const createNotification = async (notification: Omit<Notification, '_id' | 'id' | 'created_at'>) => {
  try {
    const db = database.getDb();
    const newNotification: Notification = {
      ...notification,
      created_at: new Date()
    };
    
    const result = await db.collection('notifications').insertOne(newNotification);
    return result.insertedId.toString();
  } catch (error) {
    console.error('Create notification error:', error);
    throw error;
  }
};

// Get user's notifications
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const { unread_only = 'false', limit = '20' } = req.query;
    const db = database.getDb();
    
    const filter: any = { user_id: userId };
    if (unread_only === 'true') {
      filter.read = false;
    }
    
    const notifications = await db.collection('notifications')
      .find(filter)
      .sort({ created_at: -1 })
      .limit(parseInt(limit as string))
      .toArray();
    
    res.json({
      data: notifications.map(formatResponse),
      error: null
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Get notification count (unread)
router.get('/count', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const db = database.getDb();
    
    const count = await db.collection('notifications').countDocuments({
      user_id: userId,
      read: false
    });
    
    res.json({
      data: { count },
      error: null
    });
  } catch (error) {
    console.error('Get notification count error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Mark notification as read
router.put('/:id/read', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = database.getDb();
    
    const result = await db.collection('notifications').updateOne(
      { 
        _id: new ObjectId(id),
        user_id: userId
      },
      { $set: { read: true } }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ data: null, error: 'Notification not found' });
    }
    
    res.json({
      data: { success: true },
      error: null
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Mark all notifications as read
router.put('/read-all', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const db = database.getDb();
    
    const result = await db.collection('notifications').updateMany(
      { 
        user_id: userId,
        read: false
      },
      { $set: { read: true } }
    );
    
    res.json({
      data: { updated_count: result.modifiedCount },
      error: null
    });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Delete notification
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const db = database.getDb();
    
    const result = await db.collection('notifications').deleteOne({
      _id: new ObjectId(id),
      user_id: userId
    });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ data: null, error: 'Notification not found' });
    }
    
    res.json({
      data: { success: true },
      error: null
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

export default router;