import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { requireAuth } from "../utils/auth.js";

const router = express.Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

const MIME_TO_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB limit

// Ensure uploads directory exists
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// POST /api/uploads - Upload a validated image (profile picture or post image)
router.post("/", requireAuth, (req, res) => {
  try {
    const { dataUrl } = req.body;

    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ error: "Image data is required." });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: "Invalid image format. Please choose PNG, JPG, WEBP, or GIF." });
    }

    const mimeType = match[1].toLowerCase();
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      return res.status(400).json({ error: "Unsupported image type. Use PNG, JPG, WEBP, or GIF." });
    }

    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > MAX_BYTES) {
      return res.status(400).json({ error: "Image must be smaller than 2 MB." });
    }

    const filename = `${req.user._id}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, filename);

    fs.writeFileSync(filePath, buffer);

    res.status(201).json({
      url: `/uploads/${filename}`,
    });
  } catch (error) {
    res.status(500).json({ error: "Image upload failed." });
  }
});

export default router;
