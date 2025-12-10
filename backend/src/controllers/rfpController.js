import pool from '../db/connection.js';
import { parseRFPFromNaturalLanguage } from '../services/aiService.js';

/**
 * Create a new RFP from natural language input
 */
export const createRFP = async (req, res) => {
  const { naturalLanguageInput } = req.body;

  if (!naturalLanguageInput) {
    return res.status(400).json({ error: 'Natural language input is required' });
  }

  try {
    // Use AI to parse the natural language input
    const structuredData = await parseRFPFromNaturalLanguage(naturalLanguageInput);

    // Calculate delivery deadline if provided as relative date
    let deliveryDeadline = structuredData.deliveryDeadline;
    if (!deliveryDeadline && naturalLanguageInput.match(/(\d+)\s*days?/i)) {
      const daysMatch = naturalLanguageInput.match(/(\d+)\s*days?/i);
      const days = parseInt(daysMatch[1]);
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + days);
      deliveryDeadline = deadline.toISOString().split('T')[0];
    }

    // Insert RFP into database
    const result = await pool.query(
      `INSERT INTO rfps (title, description, raw_input, budget, delivery_deadline, 
                        payment_terms, warranty_requirements, structured_data, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        structuredData.title,
        structuredData.description,
        naturalLanguageInput,
        structuredData.budget,
        deliveryDeadline,
        structuredData.paymentTerms,
        structuredData.warrantyRequirements,
        JSON.stringify(structuredData),
        'draft'
      ]
    );

    res.status(201).json({
      success: true,
      rfp: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating RFP:', error);
    res.status(500).json({ error: 'Failed to create RFP' });
  }
};

/**
 * Get all RFPs
 */
export const getAllRFPs = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM rfps ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      rfps: result.rows
    });
  } catch (error) {
    console.error('Error fetching RFPs:', error);
    res.status(500).json({ error: 'Failed to fetch RFPs' });
  }
};

/**
 * Get a single RFP by ID
 */
export const getRFPById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT * FROM rfps WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({
      success: true,
      rfp: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching RFP:', error);
    res.status(500).json({ error: 'Failed to fetch RFP' });
  }
};

/**
 * Update RFP status
 */
export const updateRFPStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await pool.query(
      'UPDATE rfps SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({
      success: true,
      rfp: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating RFP status:', error);
    res.status(500).json({ error: 'Failed to update RFP status' });
  }
};

/**
 * Delete an RFP
 */
export const deleteRFP = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM rfps WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({
      success: true,
      message: 'RFP deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting RFP:', error);
    res.status(500).json({ error: 'Failed to delete RFP' });
  }
};

export default {
  createRFP,
  getAllRFPs,
  getRFPById,
  updateRFPStatus,
  deleteRFP
};
