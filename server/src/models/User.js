// This file contains model definitions as JSDoc comments for reference
// The actual database operations are performed directly in the route files

/**
 * @typedef {Object} User
 * @property {import('mongodb').ObjectId} [_id]
 * @property {string} [id]
 * @property {string} email
 * @property {string} password_hash
 * @property {Date} created_at
 */

/**
 * @typedef {Object} Profile
 * @property {import('mongodb').ObjectId} [_id]
 * @property {string} [id]
 * @property {string} user_id
 * @property {'contractor' | 'laborer'} role
 * @property {string} name
 * @property {string | null} [phone]
 * @property {string | null} [bio]
 * @property {string[] | null} [skills]
 * @property {string | null} [profile_image_url]
 * @property {string | null} [address]
 * @property {string | null} [company_name]
 * @property {string | null} [company_description]
 * @property {string | null} [license_number]
 * @property {number | null} [rating]
 * @property {Date} created_at
 */

/**
 * @typedef {Object} JobCircle
 * @property {import('mongodb').ObjectId} [_id]
 * @property {string} [id]
 * @property {string} title
 * @property {string} description
 * @property {string} job_type
 * @property {string} work_type
 * @property {number} workers_needed
 * @property {Object} location
 * @property {number} location.lat
 * @property {number} location.lng
 * @property {string} address
 * @property {Date} start_date
 * @property {Date | null} [end_date]
 * @property {number} hourly_rate
 * @property {string} contractor_id
 * @property {'open' | 'in_progress' | 'filled' | 'completed' | 'cancelled'} status
 * @property {Date} created_at
 */

/**
 * @typedef {Object} JobApplication
 * @property {import('mongodb').ObjectId} [_id]
 * @property {string} [id]
 * @property {string} job_circle_id
 * @property {string} laborer_id
 * @property {'pending' | 'selected' | 'rejected' | 'confirmed' | 'completed' | 'cancelled'} status
 * @property {string | null} [note]
 * @property {Date} created_at
 */

/**
 * @typedef {Object} Notification
 * @property {import('mongodb').ObjectId} [_id]
 * @property {string} [id]
 * @property {string} user_id
 * @property {'job_application' | 'worker_selected' | 'job_confirmed' | 'job_cancelled'} type
 * @property {string} title
 * @property {string} message
 * @property {Object} [data]
 * @property {string} [data.job_circle_id]
 * @property {string} [data.job_title]
 * @property {string} [data.application_id]
 * @property {string} [data.worker_name]
 * @property {string} [data.contractor_name]
 * @property {boolean} read
 * @property {Date} created_at
 */

module.exports = {}; // Export empty object since this file only contains type definitions