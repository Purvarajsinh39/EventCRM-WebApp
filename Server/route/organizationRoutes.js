import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getActiveScanners, getPendingScanners, approveScanner, getTrashedScanners, deleteScanner, restoreScanner, getScannerDetails, getScannerLogs, assignEventToScanner, updateEventScannerStatus, getScannerAssignments, getEventAssignments } from '../controller/organizationController.js';

const router = express.Router();

router.get('/active-scanners', authenticateToken, getActiveScanners);
router.get('/pending-scanners', authenticateToken, getPendingScanners);
router.get('/trashed-scanners', authenticateToken, getTrashedScanners);
router.get('/scanner/:id', authenticateToken, getScannerDetails);
router.get('/scanner/:id/scans', authenticateToken, getScannerLogs);
router.get('/scanner/:id/assignments', authenticateToken, getScannerAssignments);
router.get('/event/:id/assignments', authenticateToken, getEventAssignments);

router.put('/approve-scanner/:id', authenticateToken, approveScanner);
router.patch('/delete-scanner/:id', authenticateToken, deleteScanner);
router.patch('/restore-scanner/:id', authenticateToken, restoreScanner);

router.post('/assign-event', authenticateToken, assignEventToScanner);
router.patch('/assign-event/:id/status', authenticateToken, updateEventScannerStatus);

export default router;
