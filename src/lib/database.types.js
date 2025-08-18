// Database types - converted from TypeScript
// export type Json =
//   | string
//   | number
//   | boolean
//   | null
//   | { [key: string]: Json | undefined }
//   | Json[]

// Additional types for MongoDB database
// export interface User {
//   id: string;
//   email: string;
//   password_hash?: string;
//   created_at: Date;
// }

// export interface Database {
//   public: {
//     Tables: {
//       users: {
//         Row: User;
//         Insert: Omit<User, 'id' | 'created_at'> & { id?: string; created_at?: Date };
//         Update: Partial<Omit<User, 'id'>>;
//       };
//       job_circles: {
//         Row: {
//           id: string
//           created_at: Date
//           title: string
//           description: string
//           job_type: string
//           work_type: string
//           workers_needed: number
//           location: { lat: number; lng: number }
//           address: string
//           partial_address?: boolean
//           start_date: Date
//           end_date: Date | null
//           hourly_rate: number
//           contractor_id: string
//           status: 'open' | 'in_progress' | 'filled' | 'completed' | 'cancelled'
//         }
//         Insert: {
//           id?: string
//           created_at?: Date
//           title: string
//           description: string
//           job_type: string
//           work_type: string
//           workers_needed: number
//           location: { lat: number; lng: number }
//           address: string
//           start_date: Date
//           end_date?: Date | null
//           hourly_rate: number
//           contractor_id: string
//           status?: 'open' | 'in_progress' | 'filled' | 'completed' | 'cancelled'
//         }
//         Update: {
//           id?: string
//           created_at?: Date
//           title?: string
//           description?: string
//           job_type?: string
//           work_type?: string
//           workers_needed?: number
//           location?: { lat: number; lng: number }
//           address?: string
//           start_date?: Date
//           end_date?: Date | null
//           hourly_rate?: number
//           contractor_id?: string
//           status?: 'open' | 'in_progress' | 'filled' | 'completed' | 'cancelled'
//         }
//       }
//       job_applications: {
//         Row: {
//           id: string
//           created_at: Date
//           job_circle_id: string
//           laborer_id: string
//           status: 'pending' | 'selected' | 'rejected' | 'confirmed' | 'completed' | 'cancelled'
//           note: string | null
//         }
//         Insert: {
//           id?: string
//           created_at?: Date
//           job_circle_id: string
//           laborer_id: string
//           status?: 'pending' | 'selected' | 'rejected' | 'confirmed' | 'completed' | 'cancelled'
//           note?: string | null
//         }
//         Update: {
//           id?: string
//           created_at?: Date
//           job_circle_id?: string
//           laborer_id?: string
//           status?: 'pending' | 'selected' | 'rejected' | 'confirmed' | 'completed' | 'cancelled'
//           note?: string | null
//         }
//       }
//       profiles: {
//         Row: {
//           id: string
//           created_at: Date
//           user_id: string
//           role: 'contractor' | 'laborer'
//           name: string
//           phone: string | null
//           bio: string | null
//           skills: string[] | null
//           profile_image_url: string | null
//           address: string | null
//           company_name: string | null
//           company_description: string | null
//           license_number: string | null
//           rating: number | null
//         }
//         Insert: {
//           id?: string
//           created_at?: Date
//           user_id: string
//           role: 'contractor' | 'laborer'
//           name: string
//           phone?: string | null
//           bio?: string | null
//           skills?: string[] | null
//           profile_image_url?: string | null
//           address?: string | null
//           company_name?: string | null
//           company_description?: string | null
//           license_number?: string | null
//           rating?: number | null
//         }
//         Update: {
//           id?: string
//           created_at?: Date
//           user_id?: string
//           role?: 'contractor' | 'laborer'
//           name?: string
//           phone?: string | null
//           bio?: string | null
//           skills?: string[] | null
//           profile_image_url?: string | null
//           address?: string | null
//           company_name?: string | null
//           company_description?: string | null
//           license_number?: string | null
//           rating?: number | null
//         }
//       }
//       notifications: {
//         Row: {
//           id: string
//           created_at: Date
//           user_id: string
//           type: 'job_application' | 'worker_selected' | 'job_confirmed' | 'job_cancelled'
//           title: string
//           message: string
//           data?: {
//             job_circle_id?: string
//             job_title?: string
//             application_id?: string
//             worker_name?: string
//             contractor_name?: string
//           }
//           read: boolean
//         }
//         Insert: {
//           id?: string
//           created_at?: Date
//           user_id: string
//           type: 'job_application' | 'worker_selected' | 'job_confirmed' | 'job_cancelled'
//           title: string
//           message: string
//           data?: {
//             job_circle_id?: string
//             job_title?: string
//             application_id?: string
//             worker_name?: string
//             contractor_name?: string
//           }
//           read?: boolean
//         }
//         Update: {
//           id?: string
//           created_at?: Date
//           user_id?: string
//           type?: 'job_application' | 'worker_selected' | 'job_confirmed' | 'job_cancelled'
//           title?: string
//           message?: string
//           data?: {
//             job_circle_id?: string
//             job_title?: string
//             application_id?: string
//             worker_name?: string
//             contractor_name?: string
//           }
//           read?: boolean
//         }
//       }
//     }
//   }
// }

// Note: Database type definitions have been converted to comments as JavaScript doesn't support interfaces.
// The actual type checking is handled at runtime in the JavaScript application.