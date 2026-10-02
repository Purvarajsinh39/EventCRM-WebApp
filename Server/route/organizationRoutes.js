import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getActiveScanners } from '../controller/organizationController.js';

const router = express.Router();

router.get('/active-scanners', authenticateToken, getActiveScanners);

export default router;
