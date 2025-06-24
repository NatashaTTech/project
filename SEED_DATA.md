# Database Seed Data

## 🌱 How to Seed the Database

Run the following command from the `/server` directory:

```bash
npm run seed
```

This will clear all existing data and populate the database with sample users, profiles, and job postings.

## 👥 Test Users Created

### 🏗️ Contractors

#### 1. John Builder - Builder Pro Construction
- **Email**: `john.builder@example.com`
- **Password**: `password123`
- **Phone**: (555) 123-4567
- **Company**: Builder Pro Construction
- **License**: CA-LIC-789456
- **Rating**: 4.8/5
- **Bio**: Experienced general contractor with 15 years in residential and commercial construction.

#### 2. Sarah Martinez - Green Build Solutions
- **Email**: `sarah.construction@example.com`
- **Password**: `password123`
- **Phone**: (555) 987-6543
- **Company**: Green Build Solutions
- **License**: CA-LIC-654321
- **Rating**: 4.9/5
- **Bio**: Sustainable building specialist focused on eco-friendly construction practices.

### 👷 Laborers

#### 1. Mike Thompson - General Labor
- **Email**: `mike.worker@example.com`
- **Password**: `password123`
- **Phone**: (555) 234-5678
- **Skills**: Framing, Concrete Work, Demolition, Heavy Lifting, Power Tools
- **Rating**: 4.6/5
- **Bio**: Reliable construction worker with experience in framing, concrete work, and general labor.

#### 2. Lisa Chen - Carpenter
- **Email**: `lisa.carpenter@example.com`
- **Password**: `password123`
- **Phone**: (555) 345-6789
- **Skills**: Carpentry, Finish Work, Custom Cabinets, Trim Installation, Wood Staining
- **Rating**: 4.7/5
- **Bio**: Skilled carpenter with expertise in custom woodwork and finish carpentry.

#### 3. Carlos Rodriguez - Painter
- **Email**: `carlos.painter@example.com`
- **Password**: `password123`
- **Phone**: (555) 456-7890
- **Skills**: Interior Painting, Exterior Painting, Drywall Repair, Color Consultation, Spray Painting
- **Rating**: 4.5/5
- **Bio**: Professional painter specializing in interior and exterior painting with attention to detail.

## 💼 Sample Job Postings

### 1. Kitchen Renovation - Tile Installation
- **Posted by**: John Builder (Builder Pro Construction)
- **Type**: Renovation / Tile Work
- **Workers Needed**: 2
- **Rate**: $35/hour
- **Location**: San Francisco, CA
- **Duration**: Jan 15-25, 2024

### 2. Bathroom Remodel - Plumbing & Electrical
- **Posted by**: Sarah Martinez (Green Build Solutions)
- **Type**: Remodel / Plumbing
- **Workers Needed**: 1
- **Rate**: $45/hour
- **Location**: Oakland, CA
- **Duration**: Jan 20 - Feb 10, 2024

### 3. Deck Construction - Framing Team
- **Posted by**: John Builder (Builder Pro Construction)
- **Type**: New Construction / Framing
- **Workers Needed**: 3
- **Rate**: $40/hour
- **Location**: Palo Alto, CA
- **Duration**: Jan 25 - Feb 15, 2024

## 🧪 Testing the Application

After seeding, you can:

1. **Login as any user** using their email and `password123`
2. **Browse jobs** as a laborer
3. **Post new jobs** as a contractor
4. **Apply to jobs** and test the application flow
5. **Update profiles** and test the profile management features

## 🔄 Re-seeding

Running `npm run seed` again will:
- Clear all existing data
- Create fresh test data
- Reset all users, profiles, and job postings

This is useful for testing or resetting the application to a clean state.