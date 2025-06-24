# Work Circle - Full Stack Application

A job marketplace application built with React frontend and Node.js/Express backend using MongoDB.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript + MongoDB
- **Database**: MongoDB with proper indexing and aggregation pipelines

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your MongoDB connection string
```

4. Start the server:
```bash
# Development mode
npm run dev:ts

# Production mode
npm run build && npm start
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the project root:
```bash
cd ..
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout
- `GET /api/auth/user` - Get current user

### Profiles
- `GET /api/profiles/user/:userId` - Get profile by user ID
- `POST /api/profiles` - Create profile
- `PUT /api/profiles/:id` - Update profile

### Job Circles
- `GET /api/job-circles` - Get all job circles
- `GET /api/job-circles/:id` - Get job circle by ID
- `POST /api/job-circles` - Create job circle
- `PUT /api/job-circles/:id` - Update job circle
- `DELETE /api/job-circles/:id` - Delete job circle

### Job Applications
- `GET /api/job-applications` - Get job applications (with query params)
- `GET /api/job-applications/:id` - Get job application by ID
- `POST /api/job-applications` - Create job application
- `PUT /api/job-applications/:id` - Update job application
- `DELETE /api/job-applications/:id` - Delete job application

## Database Schema

### Collections

1. **users**
   - `_id`: ObjectId (primary key)
   - `email`: String (unique)
   - `password_hash`: String
   - `created_at`: Date

2. **profiles**
   - `_id`: ObjectId (primary key)
   - `user_id`: String (references users)
   - `role`: 'contractor' | 'laborer'
   - `name`: String
   - `phone`: String (optional)
   - `bio`: String (optional)
   - `skills`: Array of strings (optional)
   - `profile_image_url`: String (optional)
   - `address`: String (optional)
   - `company_name`: String (optional)
   - `company_description`: String (optional)
   - `license_number`: String (optional)
   - `rating`: Number (optional)
   - `created_at`: Date

3. **job_circles**
   - `_id`: ObjectId (primary key)
   - `title`: String
   - `description`: String
   - `job_type`: String
   - `work_type`: String
   - `workers_needed`: Number
   - `location`: Object with lat/lng
   - `address`: String
   - `start_date`: Date
   - `end_date`: Date (optional)
   - `hourly_rate`: Number
   - `contractor_id`: String (references users)
   - `status`: Enum ('open', 'in_progress', 'filled', 'completed', 'cancelled')
   - `created_at`: Date

4. **job_applications**
   - `_id`: ObjectId (primary key)
   - `job_circle_id`: String (references job_circles)
   - `laborer_id`: String (references users)
   - `status`: Enum ('pending', 'selected', 'rejected', 'confirmed', 'completed', 'cancelled')
   - `note`: String (optional)
   - `created_at`: Date

## Features

- User authentication with JWT tokens
- Role-based access (contractors and laborers)
- Job posting and application system
- Profile management
- Real-time job search and filtering
- MongoDB aggregation for complex queries
- Proper error handling and validation
- CORS enabled for cross-origin requests

## Development

### Project Structure

```
project/
├── src/                 # Frontend React application
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── lib/            # API clients and utilities
│   └── stores/         # State management
├── server/             # Backend API
│   ├── src/
│   │   ├── config/     # Database configuration
│   │   ├── models/     # Data models
│   │   ├── routes/     # API route handlers
│   │   └── middleware/ # Custom middleware
└── README.md
```

### Testing

```bash
# Test backend health
curl http://localhost:3001/api/health

# Test authentication
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```