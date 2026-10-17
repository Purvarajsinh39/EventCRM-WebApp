import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/Db.js";
import authRoutes from "./route/authRoutes.js";
import profileRoutes from "./route/profileRoutes.js";
import organizationRoutes from "./route/organizationRoutes.js";
import eventRoutes from "./route/eventRoutes.js";
import subscriptionRoutes from "./route/subscriptionRoutes.js";
import bookingRoutes from "./route/bookingRoutes.js";
import attendeeRoutes from "./route/attendeeRoutes.js";
import scannerRoutes from "./route/scannerRoutes.js";
import announcementRoutes from "./route/announcementRoutes.js";
import paymentRoutes from "./route/paymentRoutes.js";
import aiRoutes from "./route/aiRoutes.js";
import { logger } from "./utils/logger.js";

const App = express();

App.use(cors());

// Capture raw body for webhook signature verification while parsing JSON
App.use(express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));
App.use(express.urlencoded({ limit: '10mb', extended: true }));
App.set("json spaces", 2);

const PORT = process.env.PORT || 5000;

// Validate Subscription configuration
const subscriptionPrice = Number(process.env.SUBSCRIPTION_PRICE_PER_EVENT);
if (isNaN(subscriptionPrice) || subscriptionPrice < 0) {
    logger.error("Configuration Error: SUBSCRIPTION_PRICE_PER_EVENT is missing or invalid.", { module: 'SYSTEM' });
    console.error("Configuration Error: SUBSCRIPTION_PRICE_PER_EVENT is missing or invalid.");
    process.exit(1);
}

App.get("/", (req, res) => {
    res.send("API Is Running!!!,Server Is Alive!!!");
});

App.get("/api/health-check", (req, res) => {
    const currentTime = new Date().toISOString();
    logger.info("Health check endpoint accessed", { module: 'SYSTEM', operation: 'HEALTH_CHECK', time: currentTime });
    res.json({
        success: true,
        message: "Event CRM Backend API is working",
        timestamp: currentTime
    });
});

App.use("/api/auth", authRoutes);
App.use("/api/profile", profileRoutes);
App.use("/api/organization", organizationRoutes);
App.use("/api/events", eventRoutes);
App.use("/api/subscription", subscriptionRoutes);
App.use("/api/bookings", bookingRoutes);
App.use("/api/attendees", attendeeRoutes);
App.use("/api/scanner", scannerRoutes);
App.use("/api/announcements", announcementRoutes);
App.use("/api/payment", paymentRoutes);
App.use("/api/ai", aiRoutes);

connectDB()
    .then(() => {
        App.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });