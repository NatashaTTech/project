// Predefined skills for construction and labor work
export const CONSTRUCTION_SKILLS = [
  // General Construction
  'General Labor',
  'Heavy Lifting',
  'Site Cleanup',
  'Material Handling',
  'Tool Operation',
  
  // Carpentry & Framing
  'Carpentry',
  'Framing',
  'Finish Carpentry',
  'Cabinet Installation',
  'Trim Work',
  'Deck Building',
  
  // Electrical
  'Electrical',
  'Wiring',
  'Electrical Installation',
  'Lighting Installation',
  'Outlet Installation',
  
  // Plumbing
  'Plumbing',
  'Pipe Installation',
  'Fixture Installation',
  'Drain Cleaning',
  'Water Heater Installation',
  
  // Masonry & Concrete
  'Masonry',
  'Concrete',
  'Bricklaying',
  'Stone Work',
  'Foundation Work',
  'Sidewalk/Driveway',
  
  // Roofing
  'Roofing',
  'Shingle Installation',
  'Roof Repair',
  'Gutter Installation',
  'Roof Inspection',
  
  // Painting & Finishing
  'Painting',
  'Interior Painting',
  'Exterior Painting',
  'Drywall',
  'Plastering',
  'Wallpaper Installation',
  
  // Flooring
  'Flooring',
  'Hardwood Installation',
  'Tile Installation',
  'Carpet Installation',
  'Laminate Installation',
  'Floor Refinishing',
  
  // HVAC
  'HVAC',
  'Ductwork',
  'Ventilation',
  'Air Conditioning',
  'Heating Systems',
  
  // Landscaping
  'Landscaping',
  'Lawn Care',
  'Tree Trimming',
  'Irrigation',
  'Hardscaping',
  'Garden Installation',
  
  // Demolition
  'Demolition',
  'Interior Demolition',
  'Debris Removal',
  'Renovation',
  
  // Specialized Skills
  'Welding',
  'Metalwork',
  'Insulation',
  'Windows & Doors',
  'Fence Installation',
  'Solar Installation',
  'Pool Installation',
  'Kitchen Remodeling',
  'Bathroom Remodeling',
  
  // Equipment Operation
  'Forklift Operation',
  'Crane Operation',
  'Excavator Operation',
  'Bulldozer Operation',
  'Power Tools',
  'Hand Tools',
  
  // Safety & Certifications
  'Safety Training',
  'OSHA Certified',
  'First Aid Certified',
  'Lead Paint Certified',
  'Asbestos Certified',
  
  // Other
  'Blueprint Reading',
  'Project Management',
  'Quality Control',
  'Inspection',
  'Maintenance',
  'Repair Work'
].sort(); // Sort alphabetically for easier browsing

// Group skills by category for better organization
export const SKILL_CATEGORIES = {
  'General': [
    'General Labor',
    'Heavy Lifting',
    'Site Cleanup',
    'Material Handling',
    'Tool Operation',
    'Power Tools',
    'Hand Tools'
  ],
  'Carpentry & Woodwork': [
    'Carpentry',
    'Framing',
    'Finish Carpentry',
    'Cabinet Installation',
    'Trim Work',
    'Deck Building'
  ],
  'Electrical': [
    'Electrical',
    'Wiring',
    'Electrical Installation',
    'Lighting Installation',
    'Outlet Installation'
  ],
  'Plumbing': [
    'Plumbing',
    'Pipe Installation',
    'Fixture Installation',
    'Drain Cleaning',
    'Water Heater Installation'
  ],
  'Masonry & Concrete': [
    'Masonry',
    'Concrete',
    'Bricklaying',
    'Stone Work',
    'Foundation Work',
    'Sidewalk/Driveway'
  ],
  'Roofing': [
    'Roofing',
    'Shingle Installation',
    'Roof Repair',
    'Gutter Installation',
    'Roof Inspection'
  ],
  'Painting & Finishing': [
    'Painting',
    'Interior Painting',
    'Exterior Painting',
    'Drywall',
    'Plastering',
    'Wallpaper Installation'
  ],
  'Flooring': [
    'Flooring',
    'Hardwood Installation',
    'Tile Installation',
    'Carpet Installation',
    'Laminate Installation',
    'Floor Refinishing'
  ],
  'HVAC': [
    'HVAC',
    'Ductwork',
    'Ventilation',
    'Air Conditioning',
    'Heating Systems'
  ],
  'Landscaping': [
    'Landscaping',
    'Lawn Care',
    'Tree Trimming',
    'Irrigation',
    'Hardscaping',
    'Garden Installation'
  ],
  'Demolition & Renovation': [
    'Demolition',
    'Interior Demolition',
    'Debris Removal',
    'Renovation',
    'Kitchen Remodeling',
    'Bathroom Remodeling'
  ],
  'Specialized': [
    'Welding',
    'Metalwork',
    'Insulation',
    'Windows & Doors',
    'Fence Installation',
    'Solar Installation',
    'Pool Installation'
  ],
  'Equipment Operation': [
    'Forklift Operation',
    'Crane Operation',
    'Excavator Operation',
    'Bulldozer Operation'
  ],
  'Safety & Certifications': [
    'Safety Training',
    'OSHA Certified',
    'First Aid Certified',
    'Lead Paint Certified',
    'Asbestos Certified'
  ],
  'Professional': [
    'Blueprint Reading',
    'Project Management',
    'Quality Control',
    'Inspection',
    'Maintenance',
    'Repair Work'
  ]
};

export default CONSTRUCTION_SKILLS;