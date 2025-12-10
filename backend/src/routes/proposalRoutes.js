import express from 'express';
import {
  sendRFPToVendors,
  checkVendorResponses,
  getProposalsForRFP,
  compareProposals,
  getVendorsForRFP
} from '../controllers/proposalController.js';

const router = express.Router();

router.post('/send', sendRFPToVendors);
router.post('/check-responses', checkVendorResponses);
router.get('/rfp/:rfpId', getProposalsForRFP);
router.get('/rfp/:rfpId/compare', compareProposals);
router.get('/rfp/:rfpId/vendors', getVendorsForRFP);

export default router;
