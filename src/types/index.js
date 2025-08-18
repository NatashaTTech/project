// Core User types - converted from TypeScript
// export interface User {
//   id: string;
//   email: string;
//   role: 'contractor' | 'laborer';
//   name: string;
//   profileComplete?: boolean;
// }

// export interface Profile {
//   id?: string;
//   user_id: string;
//   role: 'contractor' | 'laborer';
//   name: string;
//   phone: string;
//   bio: string;
//   skills?: string[] | null;
//   profile_image_url?: string | null;
//   address: string;
//   company_name?: string | null;
//   company_description?: string | null;
//   license_number?: string | null;
//   rating?: number | null;
//   created_at: Date;
// }

// Job types
// export interface JobCircle {
//   id?: string;
//   title: string;
//   description: string;
//   job_type: string;
//   work_type: string;
//   workers_needed: number;
//   location?: { lat: number; lng: number };
//   address: string;
//   start_date: Date | string;
//   end_date?: Date | string;
//   hourly_rate: number;
//   contractor_id: string;
//   status: 'open' | 'filled' | 'closed';
//   created_at: Date;
//   partial_address?: boolean;
// }

// export interface JobApplication {
//   id?: string;
//   job_circle_id: string;
//   laborer_id: string;
//   status: 'pending' | 'selected' | 'confirmed' | 'completed' | 'rejected';
//   note?: string | null;
//   created_at: Date;
//   job_circle?: JobCircle;
//   laborer?: {
//     id: string;
//     name: string;
//     skills: string[] | null;
//     rating: number | null;
//     phone?: string;
//   };
// }

// Notification types
// export interface Notification {
//   id?: string;
//   user_id: string;
//   type: 'job_application' | 'worker_selected' | 'job_confirmed' | 'general';
//   title: string;
//   message: string;
//   data?: Record<string, any>;
//   read: boolean;
//   created_at: Date;
// }

// API Response type
// export interface ApiResponse<T> {
//   data: T | null;
//   error: string | null;
// }

// Component prop types
// export interface StatsCardData {
//   title: string;
//   value: string | number;
//   icon: any; // LucideIcon
//   iconColor?: string;
//   trend?: {
//     value: string;
//     positive: boolean;
//   };
//   description?: string;
// }

// Form types
// export interface JobFormData {
//   title: string;
//   description: string;
//   job_type: string;
//   work_type: string;
//   workers_needed: number;
//   address: string;
//   start_date: string;
//   end_date?: string;
//   hourly_rate: number;
// }

// export interface ProfileFormData {
//   name: string;
//   phone: string;
//   bio: string;
//   skills?: string[];
//   address: string;
//   company_name?: string;
//   company_description?: string;
//   license_number?: string;
// }

// Note: Type definitions have been converted to comments as JavaScript doesn't support interfaces.
// The actual type checking is handled at runtime in the JavaScript application.