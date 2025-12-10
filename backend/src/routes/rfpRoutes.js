import express from 'express';
import {
  createRFP,
  getAllRFPs,
  getRFPById,
  updateRFPStatus,
  deleteRFP
} from '../controllers/rfpController.js';

const router = express.Router();

router.post('/', createRFP);
router.get('/', getAllRFPs);
router.get('/:id', getRFPById);
router.patch('/:id/status', updateRFPStatus);
router.delete('/:id', deleteRFP);

export default router;
