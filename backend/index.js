
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";

import mongoose from "mongoose";
import cors from 'cors'
import bcrypt from "bcryptjs"
import jwt from 'jsonwebtoken'

import studentRoutes from "./routes/studentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import eventRoutes from "./routes/eventRoutes.js"
import applicationRoutes from "./routes/applicationRoutes.js"
import certificateRoutes from "./routes/certificateRoutes.js"
import imageRoutes from "./routes/imageRoutes.js"
import achievementRoutes from "./routes/achievementRoutes.js"

dotenv.config({});
const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());

// Check for FRONTEND_URL
if (!process.env.FRONTEND_URL) {
  console.warn("WARNING: FRONTEND_URL is not defined! CORS errors may occur in production.");
}

const requiredEnvVars = ['MONGO_URI', 'EMAIL_USER', 'EMAIL_PASS', 'SECRET_KEY'];
const missingEnvVars = requiredEnvVars.filter(key => !process.env[key]);

if (missingEnvVars.length > 0) {
  console.error("CRITICAL ERROR: The following environment variables are missing:");
  missingEnvVars.forEach(key => console.error(` - ${key}`));
  console.error("Please add these to your Render Dashboard under 'Environment'.");
}

const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:5173'];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      console.error(`CORS Blocked: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());
//using routes
app.use('/api/students', studentRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/applications', applicationRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/achievements", achievementRoutes);




import { seedDefaultAdmins } from "./controllers/adminController.js";

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    await seedDefaultAdmins();
  } catch (err) {
    console.log('MongoDB connection error:', err);
  }
};
connectDB();

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define path to frontend dist
const distPath = path.join(__dirname, "../frontend/dist");

// Serve static files from frontend
app.use(express.static(distPath));

// Render frontend for any unknown routes
app.get("*", (req, res) => {
  // Set Cache-Control to prevent caching of index.html which causes hash mismatches on new deploys
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

  res.sendFile(path.join(distPath, "index.html"), (err) => {
    if (err) {
      console.error("Error serving index.html:", err);
      res.status(500).send("Error loading frontend");
    }
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT} 🔥`));
