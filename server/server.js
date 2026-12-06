import cors from "cors";
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import "./models/Community.js";
import "./models/Message.js";
import "./models/Notification.js";
import "./models/Post.js";
import "./models/Project.js";
import "./models/User.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import uploadRoutes, { UPLOADS_DIR } from "./routes/uploadRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "3mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

// Connect to MongoDB using the secret MONGO_URI from server/.env
async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn("MONGO_URI is missing in server/.env. Database is not connected.");
    return;
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.log("Tip: Start local MongoDB or paste your MongoDB Atlas URI into server/.env.");
  }
}

// Root test route
app.get("/", (req, res) => {
  res.json({
    app: "CircleUp API",
    status: "Running",
    endpoints: [
      "/api/health",
      "/api/auth",
      "/api/users",
      "/api/posts",
      "/api/communities",
      "/api/projects",
      "/api/notifications",
      "/api/messages",
      "/api/uploads",
      "/api/admin",
    ],
  });
});

// Mount route files
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin", adminRoutes);

// Start the server and connect to MongoDB
app.listen(PORT, () => {
  console.log(`CircleUp server running on http://localhost:${PORT}`);
  connectDatabase();
});
