import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getActiveScanners, getPendingScanners, approveScanner, getTrashedScanners, deleteScanner, restoreScanner } from '../controller/organizationController.js';

const router = express.Router();

router.get('/active-scanners', authenticateToken, getActiveScanners);
router.get('/pending-scanners', authenticateToken, getPendingScanners);
router.get('/trashed-scanners', authenticateToken, getTrashedScanners);

router.put('/approve-scanner/:id', authenticateToken, approveScanner);
router.patch('/delete-scanner/:id', authenticateToken, deleteScanner);
router.patch('/restore-scanner/:id', authenticateToken, restoreScanner);

export default router;
