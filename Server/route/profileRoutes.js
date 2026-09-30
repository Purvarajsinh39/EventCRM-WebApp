import express from "express";
import { getOrganizationProfile, getScannerProfile } from "../controller/profileController.js";
import authenticateToken from "../utils/Authmiddleware.js";

const router = express.Router();

router.get("/organization", authenticateToken, getOrganizationProfile);
router.get("/scanner", authenticateToken, getScannerProfile);

export default router;
