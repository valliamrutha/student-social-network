import express from "express";
import Notification from "../models/Notification.js";
import { requireAuth } from "../utils/auth.js";

const router = express.Router();

// GET /api/notifications - Get current user's notifications
router.get("/", requireAuth, async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter((n) => !n.read).length;

    res.json({
      unreadCount,
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        type: n.type,
        actorName: n.actorName,
        text: n.text,
        read: n.read,
        createdAt: n.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load notifications." });
  }
});

// PUT /api/notifications/read - Mark all notifications as read
router.put("/read", requireAuth, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { read: true }
    );
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark notifications as read." });
  }
});

export default router;
