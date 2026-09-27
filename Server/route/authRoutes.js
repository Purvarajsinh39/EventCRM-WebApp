import express from "express";
import {
    registerOrganization,
    registerScanner,
    verifyOtp,
    loginOrganization,
    loginScanner,
    resendOtp
} from "../controller/authController.js";

const router = express.Router();

router.post("/register/organization", registerOrganization);
router.post("/register/scanner", registerScanner);
router.post("/verify-otp", verifyOtp);
router.post("/login-organization", loginOrganization);
router.post("/login-scanner", loginScanner);
router.post("/resend-otp", resendOtp);

export default router;
