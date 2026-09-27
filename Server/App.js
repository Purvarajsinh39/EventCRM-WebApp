import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/Db.js";
import authRoutes from "./route/authRoutes.js";
import profileRoutes from "./route/profileRoutes.js";

const App = express();

App.use(cors());
App.use(express.json());
App.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;

App.get("/", (req, res) => {
    res.send("API Is Running!!!,Server Is Alive!!!");
});

App.get("/api/health-check", (req, res) => {
    res.json({
        success: true,
        message: "Event CRM Backend API is working"
    });
});

App.use("/api/auth", authRoutes);
App.use("/api/profile", profileRoutes);

connectDB()
    .then(() => {
        App.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });