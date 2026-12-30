import crypto from "node:crypto";
import User from "../models/User.js";

export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Validate standard email format
export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

// Enforce strong password policy: 8+ chars, uppercase, lowercase, and a number
export function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one uppercase letter, one lowercase letter, and one number.";
  }
  return "";
}

// Simple in-memory rate limiter for login attempts (10 failed/repeated attempts per 15 min per IP)
export function createLoginRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxAttempts = 10,
} = {}) {
  const attemptsByIp = new Map();

  const middleware = (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const record = attemptsByIp.get(ip);

    if (record && now - record.windowStart < windowMs) {
      if (record.count >= maxAttempts) {
        return res.status(429).json({
          error: "Too many login attempts. Please wait 15 minutes and try again.",
        });
      }
      record.count += 1;
    } else {
      attemptsByIp.set(ip, { count: 1, windowStart: now });
    }

    req.resetLoginRateLimit = () => attemptsByIp.delete(ip);
    next();
  };

  middleware.clear = () => attemptsByIp.clear();
  return middleware;
}

// Hash a plain-text password with a random 16-byte salt using Node's built-in scrypt
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

// Verify a plain-text password against the stored "salt:hash" string
export function verifyPassword(password, storedValue) {
  if (!storedValue || !storedValue.includes(":")) return false;

  const [salt, originalHash] = storedValue.split(":");
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, "hex");

  if (derivedBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}

// Generate a random session token for authenticated requests
export function createSessionToken() {
  return crypto.randomBytes(24).toString("hex");
}

// Return only safe user fields (never expose password or sessionToken)
export function formatSafeUser(userDoc, { includePrivate = true } = {}) {
  const safe = {
    id: userDoc._id.toString(),
    name: userDoc.name,
    major: userDoc.major,
    bio: userDoc.bio || "",
    avatarUrl: userDoc.avatarUrl || "",
    avatarBg: "#2563eb",
    role: userDoc.role || "student",
    isBanned: Boolean(userDoc.isBanned),
    skills: userDoc.skills || [],
    interests: userDoc.interests || [],
    followersCount: (userDoc.followers || []).length,
    followingCount: (userDoc.following || []).length,
    friendsCount: (userDoc.connections || []).length,
    privacy: {
      profileVisibility: userDoc.privacy?.profileVisibility || "public",
      showEmail: Boolean(userDoc.privacy?.showEmail),
      allowMessagesFrom: userDoc.privacy?.allowMessagesFrom || "everyone",
    },
  };

  if (includePrivate || safe.privacy.showEmail) {
    safe.email = userDoc.email;
  }

  if (includePrivate) {
    safe.connections = (userDoc.connections || []).map((id) => id.toString());
    safe.following = (userDoc.following || []).map((id) => id.toString());
    safe.followers = (userDoc.followers || []).map((id) => id.toString());
    safe.friendRequestsSent = (userDoc.friendRequestsSent || []).map((id) => id.toString());
    safe.friendRequestsReceived = (userDoc.friendRequestsReceived || []).map((id) =>
      id.toString()
    );
  }

  return safe;
}

// Middleware to protect private API routes
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({ error: "Please log in to continue." });
  }

  try {
    const user = await User.findOne({ sessionToken: token });
    if (!user) {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }

    if (user.sessionExpiresAt && user.sessionExpiresAt < new Date()) {
      user.sessionToken = "";
      user.sessionExpiresAt = null;
      await user.save();
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }

    if (user.isBanned) {
      return res.status(403).json({ error: "Your account has been suspended by an admin." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ error: "Authentication check failed." });
  }
}

// Middleware to protect admin-only API routes
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}
