import express from "express";
import {
    registerOrganization,
    registerScanner,
    verifyOtp,
    loginOrganization,
    loginScanner,
    resendOtp,
    getMe,
    forgotPassword,
    verifyResetOtp,
    resetPassword
} from "../controller/authController.js";
import authenticateToken from "../utils/Authmiddleware.js";

const router = express.Router();

router.post("/register/organization", registerOrganization);
router.post("/register/scanner", registerScanner);
router.post("/verify-otp", verifyOtp);
router.post("/login-organization", loginOrganization);
router.post("/login-scanner", loginScanner);
router.post("/resend-otp", resendOtp);
router.get("/me", authenticateToken, getMe);

router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
