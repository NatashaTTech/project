const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { MongoClient, ServerApiVersion } = require('mongodb');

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
    const users = [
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
    const profiles = [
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
      // Original 3 jobs
      {
        title: 'Kitchen Renovation - Tile Installation',
        description: 'Need experienced tile installers for a modern kitchen renovation. Project includes backsplash and flooring installation.',
        job_type: 'Renovation',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Tile Installation', 'Grouting', 'Layout Planning'],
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
        job_type: 'Renovation',
        work_type: 'Full-time',
        workers_needed: 1,
        required_skills: ['Plumbing', 'Electrical', 'Pipe Installation'],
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
        job_type: 'Construction',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Framing', 'Deck Construction', 'Power Tools'],
        address: '300 University Ave, Palo Alto, CA 94301',
        start_date: new Date('2024-01-25'),
        end_date: new Date('2024-02-15'),
        hourly_rate: 40,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      
      // 50+ New diverse job circles
      {
        title: 'Office Building HVAC System Installation',
        description: 'Large commercial HVAC installation requiring experienced technicians. Must have EPA certification and experience with commercial units.',
        job_type: 'HVAC',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['HVAC Installation', 'Ductwork', 'EPA Certification', 'Commercial Systems'],
        address: '1501 Page Mill Rd, Palo Alto, CA 94304',
        start_date: new Date('2024-02-01'),
        end_date: new Date('2024-03-15'),
        hourly_rate: 55,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'House Move - Loading Crew',
        description: 'Need strong workers to help with residential move. Heavy lifting required. Must be punctual and careful with belongings.',
        job_type: 'Moving',
        work_type: 'One-time',
        workers_needed: 6,
        required_skills: ['Heavy Lifting', 'Furniture Moving', 'Packing'],
        address: '855 El Camino Real, Mountain View, CA 94040',
        start_date: new Date('2024-01-18'),
        end_date: null,
        hourly_rate: 25,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Landscape Design Installation',
        description: 'Installing new garden beds, irrigation system, and hardscaping. Need team familiar with plant installation and irrigation.',
        job_type: 'Landscaping',
        work_type: 'Part-time',
        workers_needed: 3,
        required_skills: ['Landscaping', 'Plant Installation', 'Irrigation', 'Hardscaping'],
        address: '2400 Sand Hill Rd, Menlo Park, CA 94025',
        start_date: new Date('2024-01-22'),
        end_date: new Date('2024-02-05'),
        hourly_rate: 28,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Interior House Painting',
        description: 'Complete interior paint job for 3-bedroom house. Includes prep work, priming, and two coats of paint. Looking for detail-oriented painters.',
        job_type: 'Painting',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Interior Painting', 'Surface Preparation', 'Brush and Roll Techniques'],
        address: '1200 Middlefield Rd, Redwood City, CA 94063',
        start_date: new Date('2024-01-30'),
        end_date: new Date('2024-02-12'),
        hourly_rate: 32,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Warehouse Concrete Floor Repair',
        description: 'Repairing and resurfacing concrete floors in industrial warehouse. Experience with concrete patching and industrial coatings required.',
        job_type: 'Concrete',
        work_type: 'Full-time',
        workers_needed: 5,
        required_skills: ['Concrete Work', 'Floor Resurfacing', 'Industrial Coatings', 'Power Tools'],
        address: '3000 Zanker Rd, San Jose, CA 95134',
        start_date: new Date('2024-02-05'),
        end_date: new Date('2024-02-20'),
        hourly_rate: 38,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Roof Replacement - Shingle Installation',
        description: 'Complete roof replacement on residential home. Need experienced roofers comfortable working at heights with shingle installation.',
        job_type: 'Roofing',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Roofing', 'Shingle Installation', 'Safety Harness', 'Roof Tear-off'],
        address: '700 University Ave, Los Gatos, CA 95032',
        start_date: new Date('2024-02-10'),
        end_date: new Date('2024-02-25'),
        hourly_rate: 42,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Electrical Panel Upgrade',
        description: 'Upgrading electrical panels in apartment complex. Licensed electricians only. Must have experience with multi-unit residential work.',
        job_type: 'Electrical',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Electrical Wiring', 'Panel Installation', 'Circuit Testing', 'Electrical Code'],
        address: '1500 Park Ave, San Jose, CA 95126',
        start_date: new Date('2024-02-08'),
        end_date: new Date('2024-03-01'),
        hourly_rate: 50,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Demolition - Kitchen Tear Out',
        description: 'Careful demolition of existing kitchen for renovation. Need to preserve surrounding areas while removing cabinets, counters, and flooring.',
        job_type: 'Demolition',
        work_type: 'One-time',
        workers_needed: 3,
        required_skills: ['Demolition', 'Hand Tools', 'Debris Removal', 'Dust Control'],
        address: '450 Cambridge Ave, Palo Alto, CA 94306',
        start_date: new Date('2024-01-28'),
        end_date: null,
        hourly_rate: 30,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Hardwood Floor Installation',
        description: 'Installing engineered hardwood flooring in living areas. Experience with floor prep, installation, and finishing required.',
        job_type: 'Flooring',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Flooring Installation', 'Subfloor Preparation', 'Trim Work', 'Floor Finishing'],
        address: '890 Middlefield Rd, Mountain View, CA 94043',
        start_date: new Date('2024-02-12'),
        end_date: new Date('2024-02-26'),
        hourly_rate: 36,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Custom Cabinet Installation',
        description: 'Installing custom kitchen cabinets. Need experienced carpenters familiar with precision installation and hardware mounting.',
        job_type: 'Carpentry',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Carpentry', 'Cabinet Installation', 'Hardware Mounting', 'Precision Measuring'],
        address: '2100 University Ave, Berkeley, CA 94704',
        start_date: new Date('2024-02-15'),
        end_date: new Date('2024-03-05'),
        hourly_rate: 44,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Brick Patio Construction',
        description: 'Building brick patio with fire pit area. Need masons experienced in brickwork, mortar mixing, and outdoor construction.',
        job_type: 'Masonry',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Masonry', 'Bricklaying', 'Mortar Mixing', 'Fire Pit Construction'],
        address: '1800 Coyote Point Dr, San Mateo, CA 94401',
        start_date: new Date('2024-02-20'),
        end_date: new Date('2024-03-10'),
        hourly_rate: 40,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Welding - Steel Frame Assembly',
        description: 'Welding steel frames for commercial building. MIG and TIG welding experience required. Must be able to read blueprints.',
        job_type: 'Welding',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['MIG Welding', 'TIG Welding', 'Blueprint Reading', 'Steel Fabrication'],
        address: '3500 Bayshore Blvd, Brisbane, CA 94005',
        start_date: new Date('2024-02-18'),
        end_date: new Date('2024-04-01'),
        hourly_rate: 48,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Building Maintenance - Multiple Tasks',
        description: 'Ongoing maintenance work including minor repairs, painting touch-ups, and equipment checks. Reliable and versatile worker needed.',
        job_type: 'Maintenance',
        work_type: 'Part-time',
        workers_needed: 1,
        required_skills: ['General Maintenance', 'Basic Repairs', 'Painting', 'Equipment Operation'],
        address: '500 Terry A Francois Blvd, San Francisco, CA 94158',
        start_date: new Date('2024-02-01'),
        end_date: new Date('2024-06-01'),
        hourly_rate: 26,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Appliance Repair Service Calls',
        description: 'Repairing various home appliances including washers, dryers, and HVAC units. Experience with appliance diagnostics required.',
        job_type: 'Repair',
        work_type: 'Part-time',
        workers_needed: 2,
        required_skills: ['Appliance Repair', 'Electrical Troubleshooting', 'Diagnostic Skills', 'Customer Service'],
        address: '1400 Coleman Ave, Santa Clara, CA 95050',
        start_date: new Date('2024-01-25'),
        end_date: new Date('2024-04-25'),
        hourly_rate: 35,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Solar Panel Installation',
        description: 'Installing residential solar panel system. Experience with rooftop work and electrical connections required. Safety certification preferred.',
        job_type: 'Installation',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Solar Installation', 'Rooftop Work', 'Electrical Connections', 'Safety Protocols'],
        address: '2200 Landings Dr, Mountain View, CA 94043',
        start_date: new Date('2024-02-22'),
        end_date: new Date('2024-03-08'),
        hourly_rate: 41,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Event Setup and Breakdown',
        description: 'Setting up and tearing down equipment for corporate events. Heavy lifting and attention to detail required. Weekend work.',
        job_type: 'Other',
        work_type: 'Part-time',
        workers_needed: 8,
        required_skills: ['Event Setup', 'Heavy Lifting', 'Equipment Handling', 'Teamwork'],
        address: '1 Hacker Way, Menlo Park, CA 94025',
        start_date: new Date('2024-01-27'),
        end_date: new Date('2024-01-28'),
        hourly_rate: 24,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Post-Construction Cleanup',
        description: 'Thorough cleanup after major renovation project. Includes debris removal, dust cleaning, and final detailing.',
        job_type: 'Cleanup',
        work_type: 'One-time',
        workers_needed: 4,
        required_skills: ['Construction Cleanup', 'Debris Removal', 'Detail Cleaning', 'Safety Equipment'],
        address: '2700 Sand Hill Rd, Menlo Park, CA 94025',
        start_date: new Date('2024-01-31'),
        end_date: new Date('2024-02-02'),
        hourly_rate: 22,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Exterior House Painting',
        description: 'Complete exterior paint job including siding, trim, and deck. Must be comfortable working on ladders and scaffolding.',
        job_type: 'Painting',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Exterior Painting', 'Ladder Work', 'Surface Preparation', 'Weather Sealing'],
        address: '1750 Hillview Dr, Saratoga, CA 95070',
        start_date: new Date('2024-03-01'),
        end_date: new Date('2024-03-20'),
        hourly_rate: 34,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Residential Foundation Repair',
        description: 'Repairing foundation cracks and waterproofing basement walls. Experience with concrete repair and waterproofing materials required.',
        job_type: 'Concrete',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Foundation Repair', 'Concrete Patching', 'Waterproofing', 'Basement Work'],
        address: '900 Cherry Ave, San Bruno, CA 94066',
        start_date: new Date('2024-02-28'),
        end_date: new Date('2024-03-15'),
        hourly_rate: 39,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Commercial Roof Maintenance',
        description: 'Routine maintenance on flat commercial roofs. Includes membrane repair, drain cleaning, and HVAC unit access.',
        job_type: 'Roofing',
        work_type: 'Part-time',
        workers_needed: 2,
        required_skills: ['Flat Roof Maintenance', 'Membrane Repair', 'Height Work', 'Commercial Roofing'],
        address: '1600 Amphitheatre Pkwy, Mountain View, CA 94043',
        start_date: new Date('2024-02-05'),
        end_date: new Date('2024-05-05'),
        hourly_rate: 37,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Data Center Cable Installation',
        description: 'Installing network cables and power distribution in data center. Experience with structured cabling and rack installations.',
        job_type: 'Electrical',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Cable Installation', 'Network Cabling', 'Rack Installation', 'Data Center Work'],
        address: '1901 S Norfolk St, San Mateo, CA 94403',
        start_date: new Date('2024-03-05'),
        end_date: new Date('2024-04-02'),
        hourly_rate: 46,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Office Space Demolition',
        description: 'Selective demolition of office cubicles and non-load bearing walls. Careful removal to preserve electrical and HVAC systems.',
        job_type: 'Demolition',
        work_type: 'One-time',
        workers_needed: 5,
        required_skills: ['Selective Demolition', 'Office Systems', 'Dust Control', 'Debris Management'],
        address: '101 S Ellsworth Ave, San Mateo, CA 94401',
        start_date: new Date('2024-02-14'),
        end_date: new Date('2024-02-16'),
        hourly_rate: 31,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Luxury Bathroom Flooring',
        description: 'Installing premium tile flooring in luxury bathroom renovation. Requires experience with high-end materials and precision work.',
        job_type: 'Flooring',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Luxury Tile Installation', 'Precision Cutting', 'Waterproofing', 'High-end Finishes'],
        address: '25500 Hawthorne Blvd, Torrance, CA 90505',
        start_date: new Date('2024-03-10'),
        end_date: new Date('2024-03-25'),
        hourly_rate: 45,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Staircase Construction',
        description: 'Building custom wooden staircase with handrails. Advanced carpentry skills required including precise angle cuts and fitting.',
        job_type: 'Carpentry',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Advanced Carpentry', 'Stair Construction', 'Handrail Installation', 'Precision Woodwork'],
        address: '555 Bryant St, Palo Alto, CA 94301',
        start_date: new Date('2024-03-12'),
        end_date: new Date('2024-04-05'),
        hourly_rate: 47,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Stone Fireplace Construction',
        description: 'Building natural stone fireplace and hearth. Experience with stone cutting, mortar work, and fireplace construction codes required.',
        job_type: 'Masonry',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Stone Masonry', 'Fireplace Construction', 'Stone Cutting', 'Code Compliance'],
        address: '3200 Park Blvd, Palo Alto, CA 94306',
        start_date: new Date('2024-03-15'),
        end_date: new Date('2024-04-10'),
        hourly_rate: 43,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Industrial Pipe Welding',
        description: 'Welding industrial piping systems. Must be certified in pipe welding with experience in industrial environments.',
        job_type: 'Welding',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Pipe Welding', 'Industrial Welding', 'Welding Certification', 'Safety Protocols'],
        address: '1000 Elwell Ct, Palo Alto, CA 94303',
        start_date: new Date('2024-03-18'),
        end_date: new Date('2024-05-15'),
        hourly_rate: 52,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'School Building Maintenance',
        description: 'Ongoing maintenance at elementary school including playground equipment checks, minor repairs, and safety inspections.',
        job_type: 'Maintenance',
        work_type: 'Part-time',
        workers_needed: 2,
        required_skills: ['Facility Maintenance', 'Playground Equipment', 'Safety Inspection', 'Basic Repairs'],
        address: '750 San Antonio Rd, Palo Alto, CA 94303',
        start_date: new Date('2024-02-26'),
        end_date: new Date('2024-06-15'),
        hourly_rate: 28,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'HVAC Unit Repair',
        description: 'Repairing and servicing commercial HVAC units. Experience with troubleshooting, parts replacement, and system testing.',
        job_type: 'Repair',
        work_type: 'Part-time',
        workers_needed: 2,
        required_skills: ['HVAC Repair', 'System Diagnostics', 'Parts Replacement', 'Commercial Units'],
        address: '4000 Middlefield Rd, Palo Alto, CA 94303',
        start_date: new Date('2024-02-20'),
        end_date: new Date('2024-05-20'),
        hourly_rate: 42,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Home Security System Installation',
        description: 'Installing comprehensive home security systems including cameras, sensors, and control panels. Low voltage electrical experience required.',
        job_type: 'Installation',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Security Systems', 'Low Voltage Electrical', 'Camera Installation', 'System Programming'],
        address: '2500 El Camino Real, Palo Alto, CA 94306',
        start_date: new Date('2024-03-20'),
        end_date: new Date('2024-04-15'),
        hourly_rate: 38,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Restaurant Kitchen Setup',
        description: 'Setting up commercial kitchen equipment for new restaurant. Heavy lifting and equipment positioning required.',
        job_type: 'Other',
        work_type: 'One-time',
        workers_needed: 6,
        required_skills: ['Commercial Equipment', 'Heavy Lifting', 'Equipment Positioning', 'Restaurant Setup'],
        address: '180 El Camino Real, Palo Alto, CA 94301',
        start_date: new Date('2024-02-25'),
        end_date: new Date('2024-02-28'),
        hourly_rate: 27,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Construction Site Cleanup',
        description: 'Daily cleanup and debris removal at active construction site. Must follow safety protocols and work around ongoing construction.',
        job_type: 'Cleanup',
        work_type: 'Part-time',
        workers_needed: 3,
        required_skills: ['Construction Cleanup', 'Safety Protocols', 'Debris Removal', 'Site Safety'],
        address: '4150 Network Cir, Santa Clara, CA 95054',
        start_date: new Date('2024-02-12'),
        end_date: new Date('2024-05-12'),
        hourly_rate: 23,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Fence Installation and Repair',
        description: 'Installing new wooden privacy fence and repairing existing sections. Experience with post setting and panel installation.',
        job_type: 'Other',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Fence Installation', 'Post Setting', 'Wood Working', 'Property Line Work'],
        address: '1500 Fashion Island Blvd, San Mateo, CA 94404',
        start_date: new Date('2024-03-25'),
        end_date: new Date('2024-04-08'),
        hourly_rate: 29,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Pool Deck Resurfacing',
        description: 'Resurfacing concrete pool deck with decorative coating. Experience with pool area work and decorative concrete finishes.',
        job_type: 'Concrete',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Concrete Resurfacing', 'Decorative Finishes', 'Pool Area Work', 'Surface Preparation'],
        address: '1200 Hillview Dr, Saratoga, CA 95070',
        start_date: new Date('2024-04-01'),
        end_date: new Date('2024-04-12'),
        hourly_rate: 36,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Metal Roof Installation',
        description: 'Installing metal roofing on industrial building. Experience with metal roofing systems and industrial construction required.',
        job_type: 'Roofing',
        work_type: 'Full-time',
        workers_needed: 5,
        required_skills: ['Metal Roofing', 'Industrial Construction', 'Height Work', 'Metal Fabrication'],
        address: '2000 Corporate Ct, San Jose, CA 95131',
        start_date: new Date('2024-04-05'),
        end_date: new Date('2024-05-01'),
        hourly_rate: 44,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Smart Home Electrical Upgrade',
        description: 'Upgrading electrical system for smart home automation. Experience with smart switches, outlets, and home automation systems.',
        job_type: 'Electrical',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Smart Home Systems', 'Electrical Upgrade', 'Home Automation', 'Low Voltage'],
        address: '800 High St, Palo Alto, CA 94301',
        start_date: new Date('2024-04-08'),
        end_date: new Date('2024-04-22'),
        hourly_rate: 48,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Garage Conversion - Framing',
        description: 'Converting garage to living space. Need framers to add walls, insulation, and prepare for electrical and plumbing.',
        job_type: 'Construction',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Framing', 'Garage Conversion', 'Insulation', 'Building Codes'],
        address: '600 Addison Ave, Palo Alto, CA 94301',
        start_date: new Date('2024-04-10'),
        end_date: new Date('2024-05-05'),
        hourly_rate: 38,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Luxury Vinyl Plank Installation',
        description: 'Installing luxury vinyl plank flooring throughout home. Experience with LVP installation and subfloor preparation required.',
        job_type: 'Flooring',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['LVP Installation', 'Subfloor Preparation', 'Precision Cutting', 'Trim Work'],
        address: '1400 Webster St, Palo Alto, CA 94301',
        start_date: new Date('2024-04-12'),
        end_date: new Date('2024-04-26'),
        hourly_rate: 33,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Built-in Shelving Construction',
        description: 'Building custom built-in shelving units for home office and library. Advanced carpentry skills and custom millwork experience.',
        job_type: 'Carpentry',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Custom Millwork', 'Built-in Construction', 'Precision Measuring', 'Advanced Carpentry'],
        address: '2200 Forest Ave, San Jose, CA 95128',
        start_date: new Date('2024-04-15'),
        end_date: new Date('2024-05-10'),
        hourly_rate: 46,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Retaining Wall Construction',
        description: 'Building segmental retaining wall for slope stabilization. Experience with retaining wall systems and drainage required.',
        job_type: 'Masonry',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Retaining Walls', 'Segmental Block', 'Drainage Systems', 'Excavation'],
        address: '1800 Miramonte Ave, Mountain View, CA 94040',
        start_date: new Date('2024-04-18'),
        end_date: new Date('2024-05-15'),
        hourly_rate: 41,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Structural Steel Welding',
        description: 'Welding structural steel for commercial building addition. Must be certified in structural welding with AWS certification.',
        job_type: 'Welding',
        work_type: 'Full-time',
        workers_needed: 3,
        required_skills: ['Structural Welding', 'AWS Certification', 'Blueprint Reading', 'Heavy Steel'],
        address: '3100 De La Cruz Blvd, Santa Clara, CA 95054',
        start_date: new Date('2024-04-20'),
        end_date: new Date('2024-06-15'),
        hourly_rate: 55,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Hospital Equipment Maintenance',
        description: 'Routine maintenance of hospital equipment and facilities. Must have experience with medical facility requirements and protocols.',
        job_type: 'Maintenance',
        work_type: 'Part-time',
        workers_needed: 2,
        required_skills: ['Medical Facility Maintenance', 'Equipment Servicing', 'Hospital Protocols', 'Compliance'],
        address: '300 Pasteur Dr, Stanford, CA 94305',
        start_date: new Date('2024-03-01'),
        end_date: new Date('2024-08-01'),
        hourly_rate: 32,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Elevator Repair Service',
        description: 'Repairing and maintaining elevator systems in office building. Must be certified elevator technician with mechanical experience.',
        job_type: 'Repair',
        work_type: 'Full-time',
        workers_needed: 2,
        required_skills: ['Elevator Repair', 'Mechanical Systems', 'Certification Required', 'Troubleshooting'],
        address: '525 University Ave, Palo Alto, CA 94301',
        start_date: new Date('2024-03-05'),
        end_date: new Date('2024-06-05'),
        hourly_rate: 58,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Fiber Optic Cable Installation',
        description: 'Installing fiber optic cables for high-speed internet infrastructure. Experience with fiber splicing and testing required.',
        job_type: 'Installation',
        work_type: 'Full-time',
        workers_needed: 4,
        required_skills: ['Fiber Optic Installation', 'Cable Splicing', 'Testing Equipment', 'Telecommunications'],
        address: '1 DNA Way, South San Francisco, CA 94080',
        start_date: new Date('2024-04-25'),
        end_date: new Date('2024-06-20'),
        hourly_rate: 44,
        contractor_id: userIds[0],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Trade Show Booth Setup',
        description: 'Setting up and dismantling trade show booths and displays. Weekend work required. Experience with modular display systems.',
        job_type: 'Other',
        work_type: 'Part-time',
        workers_needed: 6,
        required_skills: ['Trade Show Setup', 'Modular Displays', 'Assembly Work', 'Customer Interaction'],
        address: '5001 Great America Pkwy, Santa Clara, CA 95054',
        start_date: new Date('2024-03-30'),
        end_date: new Date('2024-04-01'),
        hourly_rate: 26,
        contractor_id: userIds[1],
        status: 'open',
        created_at: new Date()
      },
      {
        title: 'Hazmat Site Cleanup',
        description: 'Specialized cleanup of contaminated construction site. Must have hazmat training and certification. Safety equipment provided.',
        job_type: 'Cleanup',
        work_type: 'One-time',
        workers_needed: 4,
        required_skills: ['Hazmat Certification', 'Safety Protocols', 'Contamination Cleanup', 'Specialized Equipment'],
        address: '2400 Bayshore Pkwy, Mountain View, CA 94043',
        start_date: new Date('2024-04-02'),
        end_date: new Date('2024-04-08'),
        hourly_rate: 45,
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