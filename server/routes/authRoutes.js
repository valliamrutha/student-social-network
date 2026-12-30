import express from "express";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import {
  createLoginRateLimiter,
  createSessionToken,
  formatSafeUser,
  hashPassword,
  isValidEmail,
  requireAuth,
  SESSION_DURATION_MS,
  validatePasswordStrength,
  verifyPassword,
} from "../utils/auth.js";

const router = express.Router();
export const loginRateLimiter = createLoginRateLimiter();

// POST /api/auth/register - Create a new student account
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, major, interests } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = hashPassword(password);
    const token = createSessionToken();
    const sessionExpiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    const cleanInterests = Array.isArray(interests)
      ? interests.map((item) => String(item).trim()).filter(Boolean)
      : [];

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: passwordHash,
      major: major?.trim() || "Computer Science Student",
      interests: cleanInterests,
      sessionToken: token,
      sessionExpiresAt,
    });

    await Notification.create({
      recipient: user._id,
      type: "system",
      text: "Welcome to CircleUp! Complete your profile skills and discover peers.",
    });

    res.status(201).json({
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// POST /api/auth/login - Verify credentials and start a session
router.post("/login", loginRateLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (user.isBanned) {
      return res.status(403).json({ error: "Your account has been suspended by an admin." });
    }

    const token = createSessionToken();
    user.sessionToken = token;
    user.sessionExpiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await user.save();

    req.resetLoginRateLimit?.();

    res.json({
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: "Login failed. Please try again." });
  }
});

// POST /api/auth/logout - Clear active session token
router.post("/logout", requireAuth, async (req, res) => {
  try {
    req.user.sessionToken = "";
    req.user.sessionExpiresAt = null;
    await req.user.save();
    res.json({ ok: true, message: "Logged out successfully." });
  } catch (error) {
    res.status(500).json({ error: "Logout failed." });
  }
});

// GET /api/auth/me - Get currently logged-in user
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: formatSafeUser(req.user) });
});

export default router;
