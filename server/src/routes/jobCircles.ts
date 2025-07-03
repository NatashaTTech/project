import express from 'express';
import { ObjectId } from 'mongodb';
import { database } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { JobCircle } from '../models/User';
import { emailService } from '../services/emailService';

const router = express.Router();

// Helper function to hide exact address for non-accepted workers
const hideAddress = (address: string): string => {
  // Extract city and state/country from the address
  // Assuming format like "123 Main St, San Francisco, CA 94102"
  const parts = address.split(',');
  if (parts.length >= 2) {
    // Return city and state/country, hide street address
    return parts.slice(-2).join(',').trim();
  }
  // Fallback: just show the last part
  return parts[parts.length - 1]?.trim() || 'Location available upon acceptance';
};

// Helper function to check if user has access to full address
const canViewFullAddress = async (jobCircleId: string, userId: string): Promise<boolean> => {
  const db = database.getDb();
  
  // Check if user is the contractor who posted the job
  const jobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(jobCircleId) });
  if (jobCircle && jobCircle.contractor_id === userId) {
    return true;
  }
  
  // Check if user is an accepted worker (status: 'selected' or 'confirmed')
  const application = await db.collection('job_applications').findOne({
    job_circle_id: jobCircleId,
    laborer_id: userId,
    status: { $in: ['selected', 'confirmed'] }
  });
  
  return !!application;
};

// Helper function to format response with address filtering
const formatResponse = async (doc: any, userId?: string) => {
  if (!doc) return null;
  
  const formatted = {
    ...doc,
    id: doc._id.toString(),
    _id: undefined
  };
  
  // If no user ID provided, hide the address (public view)
  if (!userId) {
    formatted.address = hideAddress(doc.address);
    formatted.partial_address = true;
    return formatted;
  }
  
  // Check if this user can view the full address
  const canView = await canViewFullAddress(doc._id.toString(), userId);
  if (!canView) {
    formatted.address = hideAddress(doc.address);
    formatted.partial_address = true;
  } else {
    formatted.partial_address = false;
  }
  
  return formatted;
};

// Get all job circles with optional filtering
router.get('/', async (req, res) => {
  try {
    const { status, contractor_id } = req.query;
    const db = database.getDb();
    
    const filter: any = {};
    if (status) filter.status = status;
    if (contractor_id) filter.contractor_id = contractor_id;
    
    const jobCircles = await db.collection('job_circles')
      .find(filter)
      .sort({ created_at: -1 })
      .toArray();
    
    // Get user ID from token if present
    const authHeader = req.headers['authorization'];
    let userId: string | undefined;
    
    if (authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
        userId = decoded.id;
      } catch (error) {
        // Invalid token, continue without user ID
      }
    }
    
    // Format responses with address filtering
    const formattedJobs = await Promise.all(
      jobCircles.map(job => formatResponse(job, userId))
    );
    
    res.json({
      data: formattedJobs,
      error: null
    });
  } catch (error) {
    console.error('Get job circles error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Get job circle by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = database.getDb();
    
    const jobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(id) });
    
    if (!jobCircle) {
      return res.status(404).json({ data: null, error: 'Job circle not found' });
    }
    
    // Get user ID from token if present
    const authHeader = req.headers['authorization'];
    let userId: string | undefined;
    
    if (authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
        userId = decoded.id;
      } catch (error) {
        // Invalid token, continue without user ID
      }
    }
    
    res.json({
      data: await formatResponse(jobCircle, userId),
      error: null
    });
  } catch (error) {
    console.error('Get job circle error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Create job circle
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const jobData = req.body;
    const db = database.getDb();
    
    const newJobCircle: JobCircle = {
      ...jobData,
      status: jobData.status || 'open',
      created_at: new Date()
    };
    
    const result = await db.collection('job_circles').insertOne(newJobCircle);
    const jobCircle = await db.collection('job_circles').findOne({ _id: result.insertedId });
    
    res.status(201).json({
      data: formatResponse(jobCircle),
      error: null
    });
  } catch (error) {
    console.error('Create job circle error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Update job circle
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const db = database.getDb();
    
    // Get the current job circle before updating
    const currentJobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(id) });
    
    if (!currentJobCircle) {
      return res.status(404).json({ data: null, error: 'Job circle not found' });
    }
    
    const result = await db.collection('job_circles').updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ data: null, error: 'Job circle not found' });
    }
    
    const updatedJobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(id) });
    
    // Check if the job was just filled (status changed to 'filled')
    if (updates.status === 'filled' && currentJobCircle.status !== 'filled' && updatedJobCircle) {
      try {
        // Get all selected workers for this job with their profiles
        const selectedApplications = await db.collection('job_applications').aggregate([
          { $match: { job_circle_id: id, status: { $in: ['selected', 'confirmed'] } } },
          {
            $lookup: {
              from: 'profiles',
              localField: 'laborer_id',
              foreignField: 'user_id',
              as: 'laborer_profile'
            }
          },
          {
            $unwind: {
              path: '$laborer_profile',
              preserveNullAndEmptyArrays: true
            }
          }
        ]).toArray();
        
        // Get contractor profile and email
        const contractorProfile = await db.collection('profiles').findOne({ user_id: updatedJobCircle.contractor_id });
        const contractorEmail = await emailService.getUserEmail(updatedJobCircle.contractor_id);
        
        if (contractorEmail && contractorProfile && selectedApplications.length > 0) {
          // Format worker data for the email
          const selectedWorkers = selectedApplications.map(app => ({
            name: app.laborer_profile?.name || 'Worker',
            phone: app.laborer_profile?.phone || undefined,
            skills: app.laborer_profile?.skills || undefined
          }));
          
          // Format start date
          const startDate = new Date(updatedJobCircle.start_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          
          // Send job filled notification email
          await emailService.sendJobFilledEmail(
            contractorEmail,
            contractorProfile.name || 'Contractor',
            updatedJobCircle.title,
            updatedJobCircle.description,
            updatedJobCircle.address,
            startDate,
            updatedJobCircle.hourly_rate,
            selectedWorkers
          );
        }
      } catch (emailError) {
        console.error('Failed to send job filled notification:', emailError);
        // Don't fail the update if email fails
      }
    }
    
    res.json({
      data: formatResponse(updatedJobCircle),
      error: null
    });
  } catch (error) {
    console.error('Update job circle error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Delete job circle
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const db = database.getDb();
    
    const result = await db.collection('job_circles').deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ data: null, error: 'Job circle not found' });
    }
    
    res.json({
      data: { message: 'Job circle deleted successfully' },
      error: null
    });
  } catch (error) {
    console.error('Delete job circle error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

export default router;