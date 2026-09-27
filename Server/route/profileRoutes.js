import express from "express";
import { getOrganizationProfile, getScannerProfile } from "../controller/profileController.js";

const router = express.Router();

router.get("/organization", getOrganizationProfile);
router.get("/scanner", getScannerProfile);

export default router;
