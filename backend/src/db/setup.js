import pool from './connection.js';

const setupDatabase = async () => {
  const client = await pool.connect();
  
  try {
    console.log('Setting up database schema...');
    
    // Create vendors table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        contact_person VARCHAR(255),
        phone VARCHAR(50),
        address TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create rfps table
    await client.query(`
      CREATE TABLE IF NOT EXISTS rfps (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(500) NOT NULL,
        description TEXT NOT NULL,
        raw_input TEXT NOT NULL,
        budget DECIMAL(15,2),
        delivery_deadline DATE,
        payment_terms VARCHAR(255),
        warranty_requirements TEXT,
        structured_data JSONB NOT NULL,
        status VARCHAR(50) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create rfp_vendors junction table
    await client.query(`
      CREATE TABLE IF NOT EXISTS rfp_vendors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        rfp_id UUID REFERENCES rfps(id) ON DELETE CASCADE,
        vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
        sent_at TIMESTAMP,
        email_sent BOOLEAN DEFAULT false,
        UNIQUE(rfp_id, vendor_id)
      );
    `);
    
    // Create proposals table
    await client.query(`
      CREATE TABLE IF NOT EXISTS proposals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        rfp_id UUID REFERENCES rfps(id) ON DELETE CASCADE,
        vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
        raw_response TEXT NOT NULL,
        parsed_data JSONB NOT NULL,
        total_price DECIMAL(15,2),
        delivery_time VARCHAR(255),
        terms TEXT,
        ai_score DECIMAL(5,2),
        ai_summary TEXT,
        received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(50) DEFAULT 'received',
        UNIQUE(rfp_id, vendor_id)
      );
    `);
    
    // Create indexes
    await client.query('CREATE INDEX IF NOT EXISTS idx_rfps_status ON rfps(status);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_proposals_rfp_id ON proposals(rfp_id);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rfp_vendors_rfp_id ON rfp_vendors(rfp_id);');
    
    console.log('Database schema setup complete!');
    
  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run setup if this file is executed directly
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  setupDatabase()
    .then(() => {
      console.log('Setup completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Setup failed:', error);
      process.exit(1);
    });
}

export default setupDatabase;
