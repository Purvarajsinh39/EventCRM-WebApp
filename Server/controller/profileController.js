import crypto from "crypto";
import User from "../model/User.js";
import { logger } from "../utils/logger.js";

const generateReqId = () => crypto.randomBytes(4).toString("hex");

export const getOrganizationProfile = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'PROFILE', operation: 'GET_ORGANIZATION', reqId };
    logger.info("Request received", { ...logCtx, params: req.params });

    try {
        const { email } = req.params;
        
        if (!email) {
            logger.warn("Validation failed: Email is required", logCtx);
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        logger.info("Organization profile lookup started", logCtx);
        const user = await User.findOne({ email, role: "organizer" });

        if (!user) {
            logger.warn("Organization profile not found", logCtx);
            return res.status(404).json({ success: false, message: "Organization profile not found." });
        }

        logger.info("Organization profile fetched successfully", logCtx);
        return res.status(200).json({
            success: true,
            message: "Organization profile fetched successfully.",
            data: {
                id: user._id,
                fullName: user.fullName,
                orgName: user.orgName,
                email: user.email,
                role: user.role,
                orgCode: user.orgCode,
                isEmailVerified: user.isEmailVerified,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        logger.error("Failed to fetch organization profile", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch profile." });
    }
};

export const getScannerProfile = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'PROFILE', operation: 'GET_SCANNER', reqId };
    logger.info("Request received", { ...logCtx, params: req.params });

    try {
        const { email } = req.params;
        
        if (!email) {
            logger.warn("Validation failed: Email is required", logCtx);
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        logger.info("Scanner profile lookup started", logCtx);
        const user = await User.findOne({ email, role: "scanner" }).populate("organizerId", "fullName orgName");

        if (!user) {
            logger.warn("Scanner profile not found", logCtx);
            return res.status(404).json({ success: false, message: "Scanner profile not found." });
        }

        logger.info("Scanner profile fetched successfully", logCtx);
        return res.status(200).json({
            success: true,
            message: "Scanner profile fetched successfully.",
            data: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                orgCode: user.orgCode,
                organizerId: user.organizerId ? user.organizerId._id : null,
                organizerName: user.organizerId ? user.organizerId.fullName : null,
                orgName: user.organizerId ? user.organizerId.orgName : null,
                isEmailVerified: user.isEmailVerified,
                isApproved: user.isApproved,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        logger.error("Failed to fetch scanner profile", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch profile." });
    }
};
