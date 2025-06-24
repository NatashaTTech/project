import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { MongoClient, ServerApiVersion } from 'mongodb';
import { User, Profile } from './models/User';

// Load environment variables
dotenv.config();

const uri = process.env.MONGODB_URI || "mongodb+srv://natashatowletech:ePDTB7WVYlPbldUK@workcircle.vh0ahuq.mongodb.net/?retryWrites=true&w=majority&appName=WorkCircle";

async function seedDatabase() {
  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    writeConcern: { w: 'majority', j: true }
  });

  try {
    console.log('Starting database seeding...');
    
    // Connect to database
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
    
    const db = client.db('workcircle');
    console.log('Connected to database:', db.databaseName);
    
    // Clear existing data
    console.log('Clearing existing data...');
    await db.collection('users').deleteMany({});
    await db.collection('profiles').deleteMany({});
    await db.collection('job_circles').deleteMany({});
    await db.collection('job_applications').deleteMany({});
    
    // Hash password for all users
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Create users
    const users: User[] = [
      // Contractors
      {
        email: 'john.builder@example.com',
        password_hash: hashedPassword,
        created_at: new Date()
      },
      {
        email: 'sarah.construction@example.com',
        password_hash: hashedPassword,
        created_at: new Date()
      },
      // Laborers
      {
        email: 'mike.worker@example.com',
        password_hash: hashedPassword,
        created_at: new Date()
      },
      {
        email: 'lisa.carpenter@example.com',
        password_hash: hashedPassword,
        created_at: new Date()
      },
      {
        email: 'carlos.painter@example.com',
        password_hash: hashedPassword,
        created_at: new Date()
      }
    ];
    
    console.log('Creating users...');
    console.log('Users to insert:', users.length);
    const userResult = await db.collection('users').insertMany(users, {
      writeConcern: { w: 'majority', j: true }
    });
    console.log('Inserted count:', userResult.insertedCount);
    const userIds = Object.values(userResult.insertedIds).map(id => id.toString());
    console.log('User IDs for profiles:', userIds);
    
    // Create profiles
    const profiles: Profile[] = [
      // Contractor 1 - John Builder
      {
        user_id: userIds[0],
        role: 'contractor',
        name: 'John Builder',
        phone: '(555) 123-4567',
        bio: 'Experienced general contractor with 15 years in residential and commercial construction.',
        skills: null,
        profile_image_url: null,
        address: '123 Main St, San Francisco, CA 94102',
        company_name: 'Builder Pro Construction',
        company_description: 'Full-service construction company specializing in home renovations, additions, and commercial buildouts. Licensed and insured with a track record of completing projects on time and within budget.',
        license_number: 'CA-LIC-789456',
        rating: 4.8,
        created_at: new Date()
      },
      // Contractor 2 - Sarah Construction
      {
        user_id: userIds[1],
        role: 'contractor',
        name: 'Sarah Martinez',
        phone: '(555) 987-6543',
        bio: 'Sustainable building specialist focused on eco-friendly construction practices.',
        skills: null,
        profile_image_url: null,
        address: '456 Oak Ave, Oakland, CA 94611',
        company_name: 'Green Build Solutions',
        company_description: 'Eco-conscious construction company committed to sustainable building practices. We specialize in green building materials, energy-efficient designs, and LEED-certified projects.',
        license_number: 'CA-LIC-654321',
        rating: 4.9,
        created_at: new Date()
      },
      // Laborer 1 - Mike Worker
      {
        user_id: userIds[2],
        role: 'laborer',
        name: 'Mike Thompson',
        phone: '(555) 234-5678',
        bio: 'Reliable construction worker with experience in framing, concrete work, and general labor.',
        skills: ['Framing', 'Concrete Work', 'Demolition', 'Heavy Lifting', 'Power Tools'],
        profile_image_url: null,
        address: '789 Pine St, San Jose, CA 95112',
        company_name: null,
        company_description: null,
        license_number: null,
        rating: 4.6,
        created_at: new Date()
      },
      // Laborer 2 - Lisa Carpenter
      {
        user_id: userIds[3],
        role: 'laborer',
        name: 'Lisa Chen',
        phone: '(555) 345-6789',
        bio: 'Skilled carpenter with expertise in custom woodwork and finish carpentry.',
        skills: ['Carpentry', 'Finish Work', 'Custom Cabinets', 'Trim Installation', 'Wood Staining'],
        profile_image_url: null,
        address: '321 Elm Dr, Berkeley, CA 94702',
        company_name: null,
        company_description: null,
        license_number: null,
        rating: 4.7,
        created_at: new Date()
      },
      // Laborer 3 - Carlos Painter
      {
        user_id: userIds[4],
        role: 'laborer',
        name: 'Carlos Rodriguez',
        phone: '(555) 456-7890',
        bio: 'Professional painter specializing in interior and exterior painting with attention to detail.',
        skills: ['Interior Painting', 'Exterior Painting', 'Drywall Repair', 'Color Consultation', 'Spray Painting'],
        profile_image_url: null,
        address: '654 Maple Ln, Fremont, CA 94536',
        company_name: null,
        company_description: null,
        license_number: null,
        rating: 4.5,
        created_at: new Date()
      }
    ];
    
    console.log('Creating profiles...');
    console.log('Profiles to insert:', profiles.length);
    const profileResult = await db.collection('profiles').insertMany(profiles, {
      writeConcern: { w: 'majority', j: true }
    });
    console.log('Profiles inserted count:', profileResult.insertedCount);
    
    // Create sample job circles
    console.log('Creating sample job circles...');
    const jobCircles = [
      {
        title: 'Kitchen Renovation - Tile Installation',
        description: 'Need experienced tile installers for a modern kitchen renovation. Project includes backsplash and flooring installation.',
        job_type: 'Renovation',
        work_type: 'Tile Work',
        workers_needed: 2,
        location: { lat: 37.7749, lng: -122.4194 },
        address: '100 Mission St, San Francisco, CA 94105',
        start_date: new Date('2024-01-15'),
        end_date: new Date('2024-01-25'),
        hourly_rate: 35,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Bathroom Remodel - Plumbing & Electrical',
        description: 'Complete bathroom remodel requiring skilled workers for plumbing rough-in and electrical work.',
        job_type: 'Remodel',
        work_type: 'Plumbing',
        workers_needed: 1,
        location: { lat: 37.8044, lng: -122.2711 },
        address: '200 Broadway, Oakland, CA 94607',
        start_date: new Date('2024-01-20'),
        end_date: new Date('2024-02-10'),
        hourly_rate: 45,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Deck Construction - Framing Team',
        description: 'Building a large outdoor deck. Need experienced framers familiar with deck construction and safety protocols.',
        job_type: 'New Construction',
        work_type: 'Framing',
        workers_needed: 3,
        location: { lat: 37.4419, lng: -122.1430 },
        address: '300 University Ave, Palo Alto, CA 94301',
        start_date: new Date('2024-01-25'),
        end_date: new Date('2024-02-15'),
        hourly_rate: 40,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      }
    ];
    
    console.log('Job circles to insert:', jobCircles.length);
    const jobCircleResult = await db.collection('job_circles').insertMany(jobCircles, {
      writeConcern: { w: 'majority', j: true }
    });
    console.log('Job circles inserted count:', jobCircleResult.insertedCount);
    
    // Verify data was actually saved
    console.log('\n🔍 Verifying data was saved...');
    const finalUserCount = await db.collection('users').countDocuments();
    const finalProfileCount = await db.collection('profiles').countDocuments();
    const finalJobCircleCount = await db.collection('job_circles').countDocuments();
    
    console.log('Final counts:');
    console.log(`  Users: ${finalUserCount}`);
    console.log(`  Profiles: ${finalProfileCount}`);
    console.log(`  Job Circles: ${finalJobCircleCount}`);
    
    if (finalUserCount > 0) {
      console.log('\nSample user data:');
      const sampleUser = await db.collection('users').findOne({});
      console.log('Sample user:', { email: sampleUser?.email, id: sampleUser?._id });
    }
    
    // Wait a moment and check again to see if there's a timing issue
    console.log('\n⏱️  Waiting 2 seconds and checking again...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const recheck1 = await db.collection('users').countDocuments();
    const recheck2 = await db.collection('profiles').countDocuments();
    const recheck3 = await db.collection('job_circles').countDocuments();
    
    console.log('Recheck counts after 2 seconds:');
    console.log(`  Users: ${recheck1}`);
    console.log(`  Profiles: ${recheck2}`);
    console.log(`  Job Circles: ${recheck3}`);
    
    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Created:');
    console.log(`   • ${users.length} users (2 contractors, 3 laborers)`);
    console.log(`   • ${profiles.length} profiles`);
    console.log(`   • ${jobCircles.length} job circles`);
    console.log('\n🔐 Login credentials:');
    console.log('   Email: any of the emails above');
    console.log('   Password: password123');
    console.log('\n👥 Users created:');
    console.log('   Contractors:');
    console.log('   • john.builder@example.com (Builder Pro Construction)');
    console.log('   • sarah.construction@example.com (Green Build Solutions)');
    console.log('   Laborers:');
    console.log('   • mike.worker@example.com (General Labor)');
    console.log('   • lisa.carpenter@example.com (Carpenter)');
    console.log('   • carlos.painter@example.com (Painter)');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the seed function
seedDatabase();