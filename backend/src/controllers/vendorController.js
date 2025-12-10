import pool from '../db/connection.js';

/**
 * Create a new vendor
 */
export const createVendor = async (req, res) => {
  const { name, email, contactPerson, phone, address, notes } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO vendors (name, email, contact_person, phone, address, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, email, contactPerson, phone, address, notes]
    );

    res.status(201).json({
      success: true,
      vendor: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ error: 'Vendor with this email already exists' });
    }
    console.error('Error creating vendor:', error);
    res.status(500).json({ error: 'Failed to create vendor' });
  }
};

/**
 * Get all vendors
 */
export const getAllVendors = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM vendors ORDER BY name ASC'
    );

    res.json({
      success: true,
      vendors: result.rows
    });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
};

/**
 * Get a single vendor by ID
 */
export const getVendorById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT * FROM vendors WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    res.json({
      success: true,
      vendor: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching vendor:', error);
    res.status(500).json({ error: 'Failed to fetch vendor' });
  }
};

/**
 * Update a vendor
 */
export const updateVendor = async (req, res) => {
  const { id } = req.params;
  const { name, email, contactPerson, phone, address, notes } = req.body;

  try {
    const result = await pool.query(
      `UPDATE vendors 
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           contact_person = COALESCE($3, contact_person),
           phone = COALESCE($4, phone),
           address = COALESCE($5, address),
           notes = COALESCE($6, notes)
       WHERE id = $7
       RETURNING *`,
      [name, email, contactPerson, phone, address, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    res.json({
      success: true,
      vendor: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating vendor:', error);
    res.status(500).json({ error: 'Failed to update vendor' });
  }
};

/**
 * Delete a vendor
 */
export const deleteVendor = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM vendors WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    res.json({
      success: true,
      message: 'Vendor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting vendor:', error);
    res.status(500).json({ error: 'Failed to delete vendor' });
  }
};

export default {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deleteVendor
};
