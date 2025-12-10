import pool from './connection.js';

const seedVendors = async () => {
  const vendors = [
    {
      name: 'TechSupply Co',
      email: 'sales@techsupply.example.com',
      contactPerson: 'Alice Johnson',
      phone: '+1-555-0101',
      address: '123 Tech Street, Silicon Valley, CA 94025',
      notes: 'Leading supplier of computer hardware'
    },
    {
      name: 'Office Solutions Inc',
      email: 'contact@officesolutions.example.com',
      contactPerson: 'Bob Smith',
      phone: '+1-555-0102',
      address: '456 Business Ave, New York, NY 10001',
      notes: 'Complete office equipment provider'
    },
    {
      name: 'Global Electronics',
      email: 'info@globalelectronics.example.com',
      contactPerson: 'Carol White',
      phone: '+1-555-0103',
      address: '789 Commerce Blvd, Austin, TX 78701',
      notes: 'International electronics distributor'
    }
  ];

  console.log('Seeding vendors...');
  
  for (const vendor of vendors) {
    try {
      await pool.query(
        `INSERT INTO vendors (name, email, contact_person, phone, address, notes)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO NOTHING`,
        [vendor.name, vendor.email, vendor.contactPerson, vendor.phone, vendor.address, vendor.notes]
      );
      console.log(`✓ Added vendor: ${vendor.name}`);
    } catch (error) {
      console.error(`✗ Error adding vendor ${vendor.name}:`, error.message);
    }
  }
};

const seedData = async () => {
  try {
    console.log('Starting database seeding...');
    await seedVendors();
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nYou can now:');
    console.log('1. Start the backend server: npm run dev');
    console.log('2. Start the frontend: cd ../frontend && npm run dev');
    console.log('3. Access the app at http://localhost:5173');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await pool.end();
  }
};

seedData();
