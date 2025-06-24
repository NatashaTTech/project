import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  id?: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

export interface Profile {
  _id?: ObjectId;
  id?: string;
  user_id: string;
  role: 'contractor' | 'laborer';
  name: string;
  phone?: string | null;
  bio?: string | null;
  skills?: string[] | null;
  profile_image_url?: string | null;
  address?: string | null;
  company_name?: string | null;
  company_description?: string | null;
  license_number?: string | null;
  rating?: number | null;
  created_at: Date;
}

export interface JobCircle {
  _id?: ObjectId;
  id?: string;
  title: string;
  description: string;
  job_type: string;
  work_type: string;
  workers_needed: number;
  location: { lat: number; lng: number };
  address: string;
  start_date: Date;
  end_date?: Date | null;
  hourly_rate: number;
  contractor_id: string;
  status: 'open' | 'in_progress' | 'filled' | 'completed' | 'cancelled';
  created_at: Date;
}

export interface JobApplication {
  _id?: ObjectId;
  id?: string;
  job_circle_id: string;
  laborer_id: string;
  status: 'pending' | 'selected' | 'rejected' | 'confirmed' | 'completed' | 'cancelled';
  note?: string | null;
  created_at: Date;
}

export interface Notification {
  _id?: ObjectId;
  id?: string;
  user_id: string;
  type: 'job_application' | 'worker_selected' | 'job_confirmed' | 'job_cancelled';
  title: string;
  message: string;
  data?: {
    job_circle_id?: string;
    job_title?: string;
    application_id?: string;
    worker_name?: string;
    contractor_name?: string;
  };
  read: boolean;
  created_at: Date;
}