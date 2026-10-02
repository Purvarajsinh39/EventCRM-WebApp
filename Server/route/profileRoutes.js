import express from "express";
import { getOrganizationProfile, getScannerProfile, changePassword } from "../controller/profileController.js";
import authenticateToken from "../utils/Authmiddleware.js";

const router = express.Router();

router.get("/organization", authenticateToken, getOrganizationProfile);
router.get("/scanner", authenticateToken, getScannerProfile);
router.put("/change-password", authenticateToken, changePassword);

export default router;
