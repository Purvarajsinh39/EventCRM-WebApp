import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getActiveScanners, getPendingScanners, approveScanner } from '../controller/organizationController.js';

const router = express.Router();

router.get('/active-scanners', authenticateToken, getActiveScanners);
router.get('/pending-scanners', authenticateToken, getPendingScanners);
router.put('/approve-scanner/:id', authenticateToken, approveScanner);

export default router;
