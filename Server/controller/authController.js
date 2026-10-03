import bcrypt from "bcrypt";
import crypto from "crypto";
import User from "../model/User.js";
import Otp from "../model/Otp.js";
import { logger } from "../utils/logger.js";
import generateToken, { generateResetToken } from "../utils/jwtutils.js";
import jwt from "jsonwebtoken";
import secretKey from "../jwtconfig.js";
import { sendOtpEmail } from "../services/emailService.js";

// Helper to generate OTP based on config
const generateOTP = () => {
    if (process.env.OTP_RANDOM === 'true') {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        if (process.env.NODE_ENV !== 'production') {
            logger.debug(`Generated OTP: ${otp}`, { module: 'AUTH', operation: 'GENERATE_OTP' });
        }
        return otp;
    }
    return process.env.STATIC_OTP || "135790";
};

// Helper for simple request ID
const generateReqId = () => crypto.randomBytes(4).toString("hex");

export const registerOrganization = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'REGISTER_ORG', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        logger.info("Validation started", logCtx);
        const { fullName, orgName, email, password, mobile } = req.body;

        if (!fullName || !orgName || !email || !password || !mobile) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "All fields are required." });
        }
        logger.info("Validation successful", logCtx);

        logger.info("Database lookup started: existing user", logCtx);
        const existingUser = await User.findOne({ email });
        logger.info("Database lookup completed: existing user", logCtx);

        if (existingUser) {
            if (existingUser.isEmailVerified) {
                logger.warn("Registration rejected: Account already exists and verified", logCtx);
                return res.status(400).json({ success: false, message: "Account with this email already exists." });
            }
            logger.info("Deleting unverified existing user", logCtx);
            await User.deleteOne({ email });
            logger.info("Deleted unverified existing user successfully", logCtx);
        }

        logger.info("Password hashing started", logCtx);
        const hashedPassword = await bcrypt.hash(password, 10);
        logger.info("Password hashing completed", logCtx);

        const orgCodePrefix = orgName.substring(0, 3).toUpperCase();
        const orgCode = `${orgCodePrefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        logger.info("Database insert started: create organizer", logCtx);
        const newOrganizer = await User.create({
            fullName,
            orgName,
            email,
            mobile,
            password: hashedPassword,
            role: "organizer",
            orgCode,
            isEmailVerified: false,
            isDelete: false
        });
        logger.info("Database insert completed: create organizer", logCtx);

        logger.info("OTP generation started", logCtx);
        const otp = generateOTP();
        const otpHash = await bcrypt.hash(otp, 10);
        logger.info("OTP generation completed", logCtx);

        const expiresMinutes = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;
        const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);

        logger.info("Database insert started: create OTP record", logCtx);
        await Otp.create({
            email,
            otpHash,
            purpose: "registration",
            userId: newOrganizer._id,
            expiresAt,
            isUsed: false,
            attempts: 0
        });
        logger.info("Database insert completed: create OTP record", logCtx);

        try {
            await sendOtpEmail(email, otp, "registration");
        } catch (emailError) {
            logger.error("Failed to send OTP email", { ...logCtx, error: emailError.message });
        }

        logger.info("Operation completed successfully", logCtx);
        return res.status(201).json({
            success: true,
            message: "Organization registered successfully. OTP generated.",
            data: {
                userId: newOrganizer._id,
                email: newOrganizer.email
            }
        });

    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const registerScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'REGISTER_SCANNER', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        logger.info("Validation started", logCtx);
        const { fullName, email, password, orgCode, mobile } = req.body;

        if (!fullName || !email || !password || !orgCode || !mobile) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "All fields are required." });
        }
        logger.info("Validation successful", logCtx);

        logger.info("Database lookup started: existing user", logCtx);
        const existingUser = await User.findOne({ email });
        logger.info("Database lookup completed: existing user", logCtx);

        if (existingUser) {
            if (existingUser.isEmailVerified) {
                logger.warn("Registration rejected: Account already exists and verified", logCtx);
                return res.status(400).json({ success: false, message: "Account with this email already exists." });
            }
            logger.info("Deleting unverified existing user", logCtx);
            await User.deleteOne({ email });
            logger.info("Deleted unverified existing user successfully", logCtx);
        }

        logger.info("Database lookup started: find organizer by orgCode", logCtx);
        const organizer = await User.findOne({ orgCode, role: "organizer" });
        logger.info("Database lookup completed: find organizer by orgCode", logCtx);

        if (!organizer) {
            logger.warn("Registration rejected: Invalid organization code", logCtx);
            return res.status(400).json({ success: false, message: "Invalid organization code." });
        }

        logger.info("Password hashing started", logCtx);
        const hashedPassword = await bcrypt.hash(password, 10);
        logger.info("Password hashing completed", logCtx);

        logger.info("Database insert started: create scanner", logCtx);
        const newScanner = await User.create({
            fullName,
            email,
            mobile,
            password: hashedPassword,
            role: "scanner",
            orgCode: organizer.orgCode,
            organizerId: organizer._id,
            isEmailVerified: false,
            isApproved: false,
            isDelete: false
        });
        logger.info("Database insert completed: create scanner", logCtx);

        logger.info("OTP generation started", logCtx);
        const otp = generateOTP();
        const otpHash = await bcrypt.hash(otp, 10);
        logger.info("OTP generation completed", logCtx);

        const expiresMinutes = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;
        const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);

        logger.info("Database insert started: create OTP record", logCtx);
        await Otp.create({
            email,
            otpHash,
            purpose: "registration",
            userId: newScanner._id,
            expiresAt,
            isUsed: false,
            attempts: 0
        });
        logger.info("Database insert completed: create OTP record", logCtx);

        try {
            await sendOtpEmail(email, otp, "registration");
        } catch (emailError) {
            logger.error("Failed to send OTP email", { ...logCtx, error: emailError.message });
        }

        logger.info("Operation completed successfully", logCtx);
        return res.status(201).json({
            success: true,
            message: "Scanner registered successfully. OTP generated.",
            data: {
                userId: newScanner._id,
                email: newScanner.email
            }
        });

    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const verifyOtp = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'VERIFY_OTP', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        logger.info("Validation started", logCtx);
        const { email, otp, purpose } = req.body;

        if (!email || !otp || !purpose) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "Email, OTP and purpose are required." });
        }
        logger.info("Validation successful", logCtx);

        logger.info("Database lookup started: latest unused OTP", logCtx);
        const latestOtpRecord = await Otp.findOne({ email, purpose, isUsed: false }).sort({ createdAt: -1 });
        logger.info("Database lookup completed: latest unused OTP", logCtx);

        if (!latestOtpRecord) {
            logger.warn("OTP verification failed: Invalid or expired OTP record not found", logCtx);
            return res.status(400).json({ success: false, message: "Invalid or expired OTP." });
        }

        if (new Date() > latestOtpRecord.expiresAt) {
            logger.warn("OTP verification failed: OTP expired", logCtx);
            return res.status(400).json({ success: false, message: "OTP has expired." });
        }

        logger.info("OTP hash comparison started", logCtx);
        const isMatch = await bcrypt.compare(otp, latestOtpRecord.otpHash);
        logger.info("OTP hash comparison completed", logCtx);

        if (!isMatch) {
            latestOtpRecord.attempts += 1;
            logger.info("Database update started: increment OTP attempts", logCtx);
            await latestOtpRecord.save();
            logger.info("Database update completed: increment OTP attempts", logCtx);
            logger.warn("OTP verification failed: OTP mismatch", logCtx);
            return res.status(400).json({ success: false, message: "Invalid OTP." });
        }

        logger.info("Database lookup started: find user by ID", logCtx);
        const user = await User.findById(latestOtpRecord.userId);
        logger.info("Database lookup completed: find user by ID", logCtx);

        if (!user) {
            logger.warn("OTP verification failed: User not found", logCtx);
            return res.status(400).json({ success: false, message: "User not found." });
        }

        if (user.isDelete) {
            logger.warn("OTP verification failed: Account deleted", logCtx);
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        user.isEmailVerified = true;
        logger.info("Database update started: mark user email verified", logCtx);
        await user.save();
        logger.info("Database update completed: mark user email verified", logCtx);

        latestOtpRecord.isUsed = true;
        logger.info("Database update started: mark OTP used", logCtx);
        await latestOtpRecord.save();
        logger.info("Database update completed: mark OTP used", logCtx);

        logger.info("Operation completed successfully", logCtx);

        const token = generateToken(user);
        
        if (user.role === 'scanner') {
            return res.status(200).json({
                success: true,
                message: "OTP verified successfully. Your account is waiting for organizer approval.",
                token,
                data: {
                    userId: user._id,
                    role: user.role,
                    isEmailVerified: user.isEmailVerified,
                    isApproved: user.isApproved
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully.",
            token,
            data: {
                userId: user._id,
                role: user.role,
                isEmailVerified: user.isEmailVerified
            }
        });

    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const loginOrganization = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'LOGIN_ORG', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        logger.info("Validation started", logCtx);
        const { email, password } = req.body;

        if (!email || !password) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }
        logger.info("Validation successful", logCtx);

        logger.info("Database lookup started: find user", logCtx);
        const user = await User.findOne({ email });
        logger.info("Database lookup completed: find user", logCtx);

        if (!user) {
            logger.warn("Login rejected: User not found", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }

        if (user.isDelete) {
            logger.warn("Login rejected: Account deleted", logCtx);
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        if (user.role !== 'organizer') {
            logger.warn("Login rejected: Invalid role for organization login", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }



        if (!user.isEmailVerified) {
            logger.warn("Login rejected: Email not verified", logCtx);
            return res.status(403).json({ success: false, message: "Please verify your email first." });
        }

        logger.info("Password hash comparison started", logCtx);
        const isMatch = await bcrypt.compare(password, user.password);
        logger.info("Password hash comparison completed", logCtx);

        if (!isMatch) {
            logger.warn("Login rejected: Invalid credentials", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }

        logger.info("Operation completed successfully", logCtx);
        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Organization login successful.",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                orgName: user.orgName,
                email: user.email,
                role: user.role,
                orgCode: user.orgCode
            }
        });

    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const loginScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'LOGIN_SCANNER', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        logger.info("Validation started", logCtx);
        const { email, password } = req.body;

        if (!email || !password) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }
        logger.info("Validation successful", logCtx);

        logger.info("Database lookup started: find user", logCtx);
        const user = await User.findOne({ email });
        logger.info("Database lookup completed: find user", logCtx);

        if (!user) {
            logger.warn("Login rejected: User not found", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }

        if (user.isDelete) {
            logger.warn("Login rejected: Account deleted", logCtx);
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        if (user.role !== 'scanner') {
            logger.warn("Login rejected: Invalid role for scanner login", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }

        if (!user.isEmailVerified) {
            logger.warn("Login rejected: Email not verified", logCtx);
            return res.status(403).json({ success: false, message: "Please verify your email first." });
        }

        // We allow login even if not approved, so the frontend can redirect to a waiting page.
        if (!user.isApproved) {
            logger.info("Scanner logged in but not approved yet", logCtx);
        }

        logger.info("Password hash comparison started", logCtx);
        const isMatch = await bcrypt.compare(password, user.password);
        logger.info("Password hash comparison completed", logCtx);

        if (!isMatch) {
            logger.warn("Login rejected: Invalid credentials", logCtx);
            return res.status(400).json({ success: false, message: "Invalid credentials." });
        }

        logger.info("Operation completed successfully", logCtx);
        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Scanner login successful.",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                orgCode: user.orgCode,
                organizerId: user.organizerId,
                isApproved: user.isApproved
            }
        });

    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const resendOtp = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'RESEND_OTP', reqId };
    logger.info("Request received", { ...logCtx, body: req.body });

    try {
        const { email, purpose } = req.body;

        if (!email || !purpose) {
            logger.warn("Validation failed: Missing required fields", logCtx);
            return res.status(400).json({ success: false, message: "Email and purpose are required." });
        }

        const user = await User.findOne({ email });
        
        if (!user) {
            logger.warn("Resend OTP failed: User not found", logCtx);
            return res.status(400).json({ success: false, message: "User not found." });
        }

        if (user.isDelete) {
            logger.warn("Resend OTP failed: Account deleted", logCtx);
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        if (user.isEmailVerified) {
            logger.warn("Resend OTP failed: Email already verified", logCtx);
            return res.status(400).json({ success: false, message: "Account is already verified." });
        }

        // Check if there is an active, unexpired OTP
        const existingOtp = await Otp.findOne({ email, purpose, isUsed: false }).sort({ createdAt: -1 });
        if (existingOtp && existingOtp.expiresAt > new Date()) {
            logger.warn("Resend OTP failed: Active OTP still exists", logCtx);
            return res.status(400).json({ 
                success: false, 
                message: "A valid OTP already exists. Please wait for it to expire before requesting a new one." 
            });
        }

        logger.info("OTP generation started", logCtx);
        const otp = generateOTP();
        const otpHash = await bcrypt.hash(otp, 10);
        logger.info("OTP generation completed", logCtx);

        const expiresMinutes = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;
        const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);

        logger.info("Database insert started: create OTP record", logCtx);
        await Otp.create({
            email,
            otpHash,
            purpose,
            userId: user._id,
            expiresAt,
            isUsed: false,
            attempts: 0
        });
        logger.info("Database insert completed: create OTP record", logCtx);

        try {
            await sendOtpEmail(email, otp, purpose);
        } catch (emailError) {
            logger.error("Failed to send OTP email", { ...logCtx, error: emailError.message });
        }

        logger.info("Operation completed successfully", logCtx);
        return res.status(200).json({
            success: true,
            message: "OTP resent successfully."
        });
    } catch (error) {
        logger.error("Operation failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }
        
        // Generate a fresh token in case user properties like isApproved have changed
        const token = generateToken(user);
        const formattedUser = {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            orgCode: user.orgCode,
            organizerId: user.organizerId,
            isEmailVerified: user.isEmailVerified,
            isApproved: user.isApproved
        };
        
        return res.status(200).json({ success: true, user: formattedUser, token });
    } catch (error) {
        logger.error("getMe failed", { error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const forgotPassword = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'FORGOT_PASSWORD', reqId };
    logger.info("Forgot password request received", logCtx);

    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        const user = await User.findOne({ email });
        if (user) {
            if (user.isDelete) {
                logger.warn("Password reset ignored: Account deleted", logCtx);
                return res.status(200).json({ success: true, message: "If the email is registered, a password reset OTP has been sent." });
            }
            logger.info("Password reset OTP generation started", logCtx);
            const otp = generateOTP();
            const otpHash = await bcrypt.hash(otp, 10);
            
            const expiresMinutes = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;
            const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);
            
            await Otp.create({
                email,
                otpHash,
                purpose: "password_reset",
                userId: user._id,
                expiresAt,
                isUsed: false,
                attempts: 0
            });
            logger.info("Password reset OTP stored successfully", logCtx);
            try {
                await sendOtpEmail(email, otp, "password_reset");
            } catch (emailError) {
                logger.error("Failed to send OTP email", { ...logCtx, error: emailError.message });
            }
        }

        // Generic response to prevent enumeration
        return res.status(200).json({
            success: true,
            message: "If the email is registered, a password reset OTP has been sent."
        });

    } catch (error) {
        logger.error("Forgot password failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const verifyResetOtp = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'VERIFY_RESET_OTP', reqId };
    logger.info("Reset OTP verification started", logCtx);

    try {
        const { email, otp } = req.body;
        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }
        if (!otp) {
            return res.status(400).json({ success: false, message: "OTP is required." });
        }

        const otpRecord = await Otp.findOne({
            email,
            purpose: "password_reset",
            isUsed: false
        }).sort({ createdAt: -1 });

        if (!otpRecord) {
            logger.warn("Invalid reset OTP", logCtx);
            return res.status(400).json({ success: false, message: "Invalid OTP." });
        }

        if (new Date() > otpRecord.expiresAt) {
            logger.warn("Reset OTP expired", logCtx);
            return res.status(400).json({ success: false, message: "OTP has expired." });
        }

        const isMatch = await bcrypt.compare(otp, otpRecord.otpHash);
        if (!isMatch) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            logger.warn("Invalid reset OTP", logCtx);
            return res.status(400).json({ success: false, message: "Invalid OTP." });
        }

        otpRecord.isUsed = true;
        await otpRecord.save();

        const user = await User.findById(otpRecord.userId);
        if (!user) {
            return res.status(400).json({ success: false, message: "User not found." });
        }

        if (user.isDelete) {
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        const resetToken = generateResetToken(user);
        logger.info("Reset OTP verified successfully", logCtx);

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully.",
            data: { resetToken }
        });

    } catch (error) {
        logger.error("Verify reset OTP failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const resetPassword = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'AUTH', operation: 'RESET_PASSWORD', reqId };
    logger.info("Password reset started", logCtx);

    try {
        const { resetToken, newPassword } = req.body;
        if (!resetToken) {
            return res.status(400).json({ success: false, message: "Reset token is required." });
        }
        if (!newPassword) {
            return res.status(400).json({ success: false, message: "New password is required." });
        }

        let decoded;
        try {
            decoded = jwt.verify(resetToken, secretKey);
        } catch (err) {
            return res.status(400).json({ success: false, message: "Invalid or expired reset token." });
        }

        if (decoded.purpose !== "password_reset") {
            return res.status(400).json({ success: false, message: "Invalid token purpose." });
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(400).json({ success: false, message: "User not found." });
        }

        if (user.isDelete) {
            return res.status(403).json({ success: false, message: "Your account has been deleted." });
        }

        // Validate token version
        if (decoded.tokenVersion !== user.passwordResetTokenVersion) {
            return res.status(400).json({ success: false, message: "Invalid or expired reset token." });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.passwordResetTokenVersion = (user.passwordResetTokenVersion || 0) + 1;
        await user.save();

        logger.info("Password reset completed successfully", logCtx);
        return res.status(200).json({
            success: true,
            message: "Password reset successfully."
        });

    } catch (error) {
        logger.error("Reset password failed", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

export const deleteAccount = async (req, res) => {
    const logCtx = { module: 'AUTH', operation: 'DELETE_ACCOUNT' };
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.isDelete) {
            return res.status(400).json({ success: false, message: 'Account is already deleted' });
        }

        user.isDelete = true;
        await user.save();

        logger.info(`User account deleted: ${user.email}`, logCtx);
        res.status(200).json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        logger.error(`Error deleting account: ${error.message}`, { ...logCtx, error: error.stack });
        res.status(500).json({ success: false, message: 'Failed to delete account', error: error.message });
    }
};
