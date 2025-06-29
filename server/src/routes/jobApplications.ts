import express from 'express';
import { ObjectId } from 'mongodb';
import { database } from '../config/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { JobApplication } from '../models/User';
import { createNotification } from './notifications';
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

// Helper function to format job circle response with address filtering
const formatJobCircleResponse = async (jobCircle: any, userId?: string) => {
  if (!jobCircle) return null;
  
  const formatted = {
    ...jobCircle,
    id: jobCircle._id?.toString() || jobCircle.id,
    _id: undefined
  };
  
  // If no user ID provided, hide the address (public view)
  if (!userId) {
    formatted.address = hideAddress(jobCircle.address);
    formatted.partial_address = true;
    return formatted;
  }
  
  // Check if this user can view the full address
  const canView = await canViewFullAddress(formatted.id, userId);
  if (!canView) {
    formatted.address = hideAddress(jobCircle.address);
    formatted.partial_address = true;
  } else {
    formatted.partial_address = false;
  }
  
  return formatted;
};

// Helper function to format response
const formatResponse = (doc: any) => {
  if (!doc) return null;
  return {
    ...doc,
    id: doc._id.toString(),
    _id: undefined
  };
};

// Get job applications with optional filtering and joins
router.get('/', async (req, res) => {
  try {
    const { laborer_id, job_circle_id, include_job_circle, include_laborer } = req.query;
    const db = database.getDb();
    
    const filter: any = {};
    if (laborer_id) filter.laborer_id = laborer_id;
    if (job_circle_id) filter.job_circle_id = job_circle_id;
    
    let pipeline: any[] = [{ $match: filter }];
    
    // Add lookup for job circle if requested
    if (include_job_circle) {
      pipeline.push(
        {
          $addFields: {
            job_circle_object_id: { $toObjectId: '$job_circle_id' }
          }
        },
        {
          $lookup: {
            from: 'job_circles',
            localField: 'job_circle_object_id',
            foreignField: '_id',
            as: 'job_circle'
          }
        },
        {
          $unwind: {
            path: '$job_circle',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $unset: 'job_circle_object_id'
        }
      );
    }
    
    // Add lookup for laborer profile if requested
    if (include_laborer) {
      pipeline.push(
        {
          $lookup: {
            from: 'profiles',
            localField: 'laborer_id',
            foreignField: 'user_id',
            as: 'laborer'
          }
        },
        {
          $unwind: {
            path: '$laborer',
            preserveNullAndEmptyArrays: true
          }
        }
      );
    }
    
    pipeline.push({ $sort: { created_at: -1 } });
    
    const applications = await db.collection('job_applications').aggregate(pipeline).toArray();
    
    // Format the response
    const formattedApplications = await Promise.all(applications.map(async app => {
      const result = formatResponse(app);
      
      if (result.job_circle) {
        // Apply address filtering to job circle data
        result.job_circle = await formatJobCircleResponse(result.job_circle, app.laborer_id);
      }
      
      if (result.laborer) {
        result.laborer = formatResponse(result.laborer);
      }
      
      return result;
    }));
    
    res.json({
      data: formattedApplications,
      error: null
    });
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Get job application by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = database.getDb();
    
    const application = await db.collection('job_applications').findOne({ _id: new ObjectId(id) });
    
    if (!application) {
      return res.status(404).json({ data: null, error: 'Job application not found' });
    }
    
    res.json({
      data: formatResponse(application),
      error: null
    });
  } catch (error) {
    console.error('Get job application error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Create job application
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const applicationData = req.body;
    const db = database.getDb();
    
    // Get user information to check role
    const userId = req.user!.id;
    const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
    
    if (!user) {
      return res.status(404).json({ data: null, error: 'User not found' });
    }
    
    // Check if user has a profile with role information
    const profile = await db.collection('profiles').findOne({ user_id: userId });
    
    if (!profile) {
      return res.status(400).json({ data: null, error: 'Profile not found. Complete your profile first.' });
    }
    
    // Prevent contractors from applying to jobs
    if (profile.role === 'contractor') {
      return res.status(403).json({ data: null, error: 'Contractors cannot apply to jobs. You can only post jobs.' });
    }
    
    // Check if application already exists
    const existingApplication = await db.collection('job_applications').findOne({
      job_circle_id: applicationData.job_circle_id,
      laborer_id: applicationData.laborer_id
    });
    
    if (existingApplication) {
      return res.status(400).json({ data: null, error: 'Application already exists' });
    }
    
    const newApplication: JobApplication = {
      ...applicationData,
      status: applicationData.status || 'pending',
      created_at: new Date()
    };
    
    const result = await db.collection('job_applications').insertOne(newApplication);
    const application = await db.collection('job_applications').findOne({ _id: result.insertedId });
    
    // Get job circle and worker details for notification
    const jobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(applicationData.job_circle_id) });
    const workerProfile = await db.collection('profiles').findOne({ user_id: applicationData.laborer_id });
    const contractorProfile = await db.collection('profiles').findOne({ user_id: jobCircle?.contractor_id });
    
    if (jobCircle && workerProfile && contractorProfile) {
      // Create notification for contractor
      try {
        await createNotification({
          user_id: jobCircle.contractor_id,
          type: 'job_application',
          title: 'New Job Application',
          message: `${workerProfile.name} has applied for your job "${jobCircle.title}"`,
          data: {
            job_circle_id: jobCircle._id.toString(),
            job_title: jobCircle.title,
            application_id: result.insertedId.toString(),
            worker_name: workerProfile.name
          },
          read: false
        });

        // Send email notification to contractor
        const contractorEmail = await emailService.getUserEmail(jobCircle.contractor_id);
        if (contractorEmail) {
          await emailService.sendJobApplicationEmail(
            contractorEmail,
            contractorProfile.name,
            workerProfile.name,
            jobCircle.title,
            jobCircle.description,
            newApplication.note || undefined
          );
        }
      } catch (notificationError) {
        console.error('Failed to create application notification:', notificationError);
        // Don't fail the application creation if notification fails
      }
    }
    
    res.status(201).json({
      data: formatResponse(application),
      error: null
    });
  } catch (error) {
    console.error('Create job application error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Update job application
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const db = database.getDb();
    
    // Get the current application before updating
    const currentApplication = await db.collection('job_applications').findOne({ _id: new ObjectId(id) });
    
    if (!currentApplication) {
      return res.status(404).json({ data: null, error: 'Job application not found' });
    }
    
    const result = await db.collection('job_applications').updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ data: null, error: 'Job application not found' });
    }
    
    const updatedApplication = await db.collection('job_applications').findOne({ _id: new ObjectId(id) });
    
    // Create notifications for status changes
    if (updates.status && updates.status !== currentApplication.status) {
      const jobCircle = await db.collection('job_circles').findOne({ _id: new ObjectId(currentApplication.job_circle_id) });
      const workerProfile = await db.collection('profiles').findOne({ user_id: currentApplication.laborer_id });
      const contractorProfile = await db.collection('profiles').findOne({ user_id: jobCircle?.contractor_id });
      
      if (jobCircle && workerProfile) {
        try {
          // Notify worker about status changes
          if (updates.status === 'selected') {
            await createNotification({
              user_id: currentApplication.laborer_id,
              type: 'worker_selected',
              title: 'You\'ve been selected!',
              message: `Congratulations! You've been selected for "${jobCircle.title}"`,
              data: {
                job_circle_id: jobCircle._id.toString(),
                job_title: jobCircle.title,
                application_id: id,
                contractor_name: contractorProfile?.name
              },
              read: false
            });

            // Send email notification to worker with full job address
            const workerEmail = await emailService.getUserEmail(currentApplication.laborer_id);
            if (workerEmail && contractorProfile) {
              const startDate = new Date(jobCircle.start_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              });

              await emailService.sendWorkerSelectedEmail(
                workerEmail,
                workerProfile.name,
                contractorProfile.name,
                jobCircle.title,
                jobCircle.description,
                jobCircle.address, // Full address included in email
                startDate,
                jobCircle.hourly_rate,
                contractorProfile.phone || undefined
              );
            }
          } else if (updates.status === 'confirmed') {
            // Notify contractor when worker confirms
            if (contractorProfile) {
              await createNotification({
                user_id: jobCircle.contractor_id,
                type: 'job_confirmed',
                title: 'Job Confirmed',
                message: `${workerProfile.name} has confirmed their participation in "${jobCircle.title}"`,
                data: {
                  job_circle_id: jobCircle._id.toString(),
                  job_title: jobCircle.title,
                  application_id: id,
                  worker_name: workerProfile.name
                },
                read: false
              });
            }
          }
        } catch (notificationError) {
          console.error('Failed to create status update notification:', notificationError);
          // Don't fail the update if notification fails
        }
      }
    }
    
    res.json({
      data: formatResponse(updatedApplication),
      error: null
    });
  } catch (error) {
    console.error('Update job application error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

// Delete job application
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const db = database.getDb();
    
    const result = await db.collection('job_applications').deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ data: null, error: 'Job application not found' });
    }
    
    res.json({
      data: { message: 'Job application deleted successfully' },
      error: null
    });
  } catch (error) {
    console.error('Delete job application error:', error);
    res.status(500).json({ data: null, error: 'Internal server error' });
  }
});

export default router;