import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

// Trust first reverse proxy (Render) so req.ip reflects the real client IP for rate limiting
app.set("trust proxy", 1);

// Build allowed CORS origins from CLIENT_URL plus local dev origins when not in production
export function getAllowedOrigins() {
  const configured = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    return Array.from(
      new Set([...configured, "http://localhost:5173", "http://127.0.0.1:5173"])
    );
  }

  return configured;
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (health checks, curl, automated tests) with no Origin header
      if (!origin) return callback(null, true);

      const allowedOrigins = getAllowedOrigins();
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS policy"));
    },
  })
);

app.use(express.json({ limit: "3mb" }));
app.use(
  "/uploads",
  express.static(UPLOADS_DIR, {
    index: false,
    setHeaders(res) {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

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

// Connect to MongoDB BEFORE listening so the server never runs without a working database
export async function startServer() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("Fatal: MONGO_URI is missing in environment variables.");
    process.exit(1);
  }

  if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL) {
    console.warn(
      "Warning: CLIENT_URL is not set; browser CORS requests will be blocked until CLIENT_URL is configured."
    );
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
    console.log("Connected to MongoDB successfully!");

    return app.listen(PORT, () => {
      console.log(`CircleUp server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Fatal: MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

const currentFile = fs.realpathSync(fileURLToPath(import.meta.url));
const entryFile = process.argv[1] ? fs.realpathSync(path.resolve(process.argv[1])) : "";
if (currentFile === entryFile) {
  startServer();
}

export default app;
