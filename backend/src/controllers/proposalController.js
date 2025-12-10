import pool from '../db/connection.js';
import { sendRFPToVendor, checkForVendorResponses, extractEmail } from '../services/emailService.js';
import { parseVendorResponse, generateProposalSummary, evaluateProposals } from '../services/aiService.js';

/**
 * Send RFP to selected vendors
 */
export const sendRFPToVendors = async (req, res) => {
  const { rfpId, vendorIds } = req.body;

  if (!rfpId || !vendorIds || vendorIds.length === 0) {
    return res.status(400).json({ error: 'RFP ID and vendor IDs are required' });
  }

  try {
    // Get RFP data
    const rfpResult = await pool.query('SELECT * FROM rfps WHERE id = $1', [rfpId]);
    if (rfpResult.rows.length === 0) {
      return res.status(404).json({ error: 'RFP not found' });
    }
    const rfp = rfpResult.rows[0];

    // Get vendors
    const vendorsResult = await pool.query(
      'SELECT * FROM vendors WHERE id = ANY($1)',
      [vendorIds]
    );
    const vendors = vendorsResult.rows;

    const results = [];

    // Send email to each vendor
    for (const vendor of vendors) {
      try {
        const emailResult = await sendRFPToVendor(vendor.email, vendor.name, rfp);
        
        // Record in rfp_vendors table
        await pool.query(
          `INSERT INTO rfp_vendors (rfp_id, vendor_id, sent_at, email_sent)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (rfp_id, vendor_id) 
           DO UPDATE SET sent_at = $3, email_sent = $4`,
          [rfpId, vendor.id, emailResult.sentAt, true]
        );

        results.push({
          vendorId: vendor.id,
          vendorName: vendor.name,
          success: true,
          sentAt: emailResult.sentAt
        });
      } catch (error) {
        results.push({
          vendorId: vendor.id,
          vendorName: vendor.name,
          success: false,
          error: error.message
        });
      }
    }

    // Update RFP status to 'sent'
    await pool.query(
      'UPDATE rfps SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['sent', rfpId]
    );

    res.json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Error sending RFPs:', error);
    res.status(500).json({ error: 'Failed to send RFPs' });
  }
};

/**
 * Check for new vendor responses and process them
 */
export const checkVendorResponses = async (req, res) => {
  try {
    const newResponses = [];

    await checkForVendorResponses(async (emailData) => {
      // Extract vendor email
      const vendorEmail = extractEmail(emailData.from);

      // Find vendor by email
      const vendorResult = await pool.query(
        'SELECT * FROM vendors WHERE email = $1',
        [vendorEmail]
      );

      if (vendorResult.rows.length === 0) {
        console.log(`Unknown vendor email: ${vendorEmail}`);
        return;
      }

      const vendor = vendorResult.rows[0];

      // Find which RFP this is responding to (check subject or recent RFPs sent to this vendor)
      const rfpVendorResult = await pool.query(
        `SELECT rv.*, r.* 
         FROM rfp_vendors rv
         JOIN rfps r ON rv.rfp_id = r.id
         WHERE rv.vendor_id = $1 AND rv.email_sent = true
         ORDER BY rv.sent_at DESC
         LIMIT 1`,
        [vendor.id]
      );

      if (rfpVendorResult.rows.length === 0) {
        console.log(`No RFP found for vendor: ${vendor.name}`);
        return;
      }

      const rfp = rfpVendorResult.rows[0];

      // Check if proposal already exists
      const existingProposal = await pool.query(
        'SELECT * FROM proposals WHERE rfp_id = $1 AND vendor_id = $2',
        [rfp.rfp_id, vendor.id]
      );

      if (existingProposal.rows.length > 0) {
        console.log(`Proposal already exists for RFP ${rfp.rfp_id} from vendor ${vendor.name}`);
        return;
      }

      // Parse vendor response using AI
      const parsedData = await parseVendorResponse(emailData.text || emailData.html, rfp);

      // Generate AI summary
      const aiSummary = await generateProposalSummary(parsedData, rfp);

      // Calculate a basic score (will be refined in comparison)
      let score = 0;
      if (parsedData.meetsRequirements) score += 40;
      if (parsedData.totalPrice && rfp.budget && parsedData.totalPrice <= rfp.budget) score += 30;
      if (parsedData.deliveryTime) score += 15;
      if (parsedData.warrantyOffered) score += 15;

      // Store proposal in database
      const proposalResult = await pool.query(
        `INSERT INTO proposals (rfp_id, vendor_id, raw_response, parsed_data, 
                               total_price, delivery_time, terms, ai_score, ai_summary, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          rfp.rfp_id,
          vendor.id,
          emailData.text || emailData.html,
          JSON.stringify(parsedData),
          parsedData.totalPrice,
          parsedData.deliveryTime,
          parsedData.termsAndConditions,
          score,
          aiSummary,
          'received'
        ]
      );

      newResponses.push({
        vendor: vendor.name,
        rfpTitle: rfp.title,
        proposal: proposalResult.rows[0]
      });
    });

    res.json({
      success: true,
      message: `Processed ${newResponses.length} new responses`,
      responses: newResponses
    });
  } catch (error) {
    console.error('Error checking vendor responses:', error);
    res.status(500).json({ error: 'Failed to check vendor responses' });
  }
};

/**
 * Get all proposals for an RFP
 */
export const getProposalsForRFP = async (req, res) => {
  const { rfpId } = req.params;

  try {
    const result = await pool.query(
      `SELECT p.*, v.name as vendor_name, v.email as vendor_email
       FROM proposals p
       JOIN vendors v ON p.vendor_id = v.id
       WHERE p.rfp_id = $1
       ORDER BY p.ai_score DESC`,
      [rfpId]
    );

    res.json({
      success: true,
      proposals: result.rows
    });
  } catch (error) {
    console.error('Error fetching proposals:', error);
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
};

/**
 * Compare and evaluate proposals for an RFP
 */
export const compareProposals = async (req, res) => {
  const { rfpId } = req.params;

  try {
    // Get RFP data
    const rfpResult = await pool.query('SELECT * FROM rfps WHERE id = $1', [rfpId]);
    if (rfpResult.rows.length === 0) {
      return res.status(404).json({ error: 'RFP not found' });
    }
    const rfp = rfpResult.rows[0];

    // Get all proposals
    const proposalsResult = await pool.query(
      `SELECT p.*, v.name as vendor_name, v.email as vendor_email
       FROM proposals p
       JOIN vendors v ON p.vendor_id = v.id
       WHERE p.rfp_id = $1`,
      [rfpId]
    );

    if (proposalsResult.rows.length === 0) {
      return res.status(404).json({ error: 'No proposals found for this RFP' });
    }

    const proposals = proposalsResult.rows.map(p => ({
      vendorId: p.vendor_id,
      vendorName: p.vendor_name,
      vendorEmail: p.vendor_email,
      totalPrice: p.total_price,
      deliveryTime: p.delivery_time,
      parsedData: p.parsed_data,
      aiSummary: p.ai_summary
    }));

    // Use AI to evaluate and compare proposals
    const evaluation = await evaluateProposals(rfp, proposals);

    // Update proposal scores based on evaluation
    for (const evalResult of evaluation.evaluations) {
      await pool.query(
        'UPDATE proposals SET ai_score = $1 WHERE rfp_id = $2 AND vendor_id = $3',
        [evalResult.score, rfpId, evalResult.vendorId]
      );
    }

    res.json({
      success: true,
      evaluation
    });
  } catch (error) {
    console.error('Error comparing proposals:', error);
    res.status(500).json({ error: 'Failed to compare proposals' });
  }
};

/**
 * Get vendors for an RFP
 */
export const getVendorsForRFP = async (req, res) => {
  const { rfpId } = req.params;

  try {
    const result = await pool.query(
      `SELECT v.*, rv.sent_at, rv.email_sent
       FROM rfp_vendors rv
       JOIN vendors v ON rv.vendor_id = v.id
       WHERE rv.rfp_id = $1`,
      [rfpId]
    );

    res.json({
      success: true,
      vendors: result.rows
    });
  } catch (error) {
    console.error('Error fetching vendors for RFP:', error);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
};

export default {
  sendRFPToVendors,
  checkVendorResponses,
  getProposalsForRFP,
  compareProposals,
  getVendorsForRFP
};
