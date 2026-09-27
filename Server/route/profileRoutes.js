import express from "express";
import { getOrganizationProfile, getScannerProfile } from "../controller/profileController.js";

const router = express.Router();

router.get("/organization/:email", getOrganizationProfile);
router.get("/scanner/:email", getScannerProfile);

export default router;
