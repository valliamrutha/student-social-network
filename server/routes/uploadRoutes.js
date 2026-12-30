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

// Verify decoded binary magic bytes match the declared image MIME type
export function hasValidImageMagicBytes(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;

  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/gif") {
    return buffer.subarray(0, 4).toString("ascii") === "GIF8";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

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
      return res
        .status(400)
        .json({ error: "Invalid image format. Please choose PNG, JPG, WEBP, or GIF." });
    }

    const mimeType = match[1].toLowerCase();
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      return res
        .status(400)
        .json({ error: "Unsupported image type. Use PNG, JPG, WEBP, or GIF." });
    }

    const buffer = Buffer.from(match[2], "base64");
    if (!buffer.length || buffer.length > MAX_BYTES) {
      return res.status(400).json({ error: "Image must be smaller than 2 MB." });
    }

    if (!hasValidImageMagicBytes(buffer, mimeType)) {
      return res
        .status(400)
        .json({ error: "Uploaded file content does not match a valid image." });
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
