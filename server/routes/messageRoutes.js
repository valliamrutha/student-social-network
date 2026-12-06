import express from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { requireAuth } from "../utils/auth.js";
import { createNotification } from "../utils/notifications.js";

const router = express.Router();

// GET /api/messages/conversations - List peers with latest message and unread counts
router.get("/conversations", requireAuth, async (req, res) => {
  try {
    const myId = req.user._id;
    const myIdStr = myId.toString();

    const [peers, messages] = await Promise.all([
      User.find({ _id: { $ne: myId }, isBanned: { $ne: true } })
        .select("name major avatarUrl privacy connections")
        .sort({ name: 1 }),
      Message.find({ $or: [{ sender: myId }, { receiver: myId }] }).sort({
        createdAt: -1,
      }),
    ]);

    const latestByPeer = new Map();
    const unreadByPeer = new Map();

    for (const msg of messages) {
      const senderStr = msg.sender.toString();
      const receiverStr = msg.receiver.toString();
      const peerId = senderStr === myIdStr ? receiverStr : senderStr;

      if (!latestByPeer.has(peerId)) {
        latestByPeer.set(peerId, {
          text: msg.text,
          createdAt: msg.createdAt,
          fromMe: senderStr === myIdStr,
        });
      }

      if (receiverStr === myIdStr && !msg.read) {
        unreadByPeer.set(peerId, (unreadByPeer.get(peerId) || 0) + 1);
      }
    }

    const conversations = peers.map((peer) => {
      const id = peer._id.toString();
      const last = latestByPeer.get(id) || null;
      const isFriend = (req.user.connections || []).some((c) => c.toString() === id);
      const canMessage =
        (peer.privacy?.allowMessagesFrom || "everyone") === "everyone" || isFriend;

      return {
        id,
        name: peer.name,
        major: peer.major,
        avatarUrl: peer.avatarUrl || "",
        canMessage,
        unreadCount: unreadByPeer.get(id) || 0,
        lastMessage: last,
      };
    });

    // Sort peers with recent conversations or unread messages first
    conversations.sort((a, b) => {
      const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return timeB - timeA;
    });

    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ error: "Failed to load conversations." });
  }
});

// GET /api/messages/:userId - Get chat history with a specific student
router.get("/:userId", requireAuth, async (req, res) => {
  try {
    const peerId = req.params.userId;
    if (!mongoose.Types.ObjectId.isValid(peerId)) {
      return res.status(400).json({ error: "Invalid user ID." });
    }

    const myId = req.user._id;

    // Mark incoming unread messages from this peer as read
    await Message.updateMany(
      { sender: peerId, receiver: myId, read: false },
      { read: true }
    );

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: peerId },
        { sender: peerId, receiver: myId },
      ],
    }).sort({ createdAt: 1 });

    res.json({
      messages: messages.map((m) => ({
        id: m._id.toString(),
        senderId: m.sender.toString(),
        receiverId: m.receiver.toString(),
        text: m.text,
        createdAt: m.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load messages." });
  }
});

// POST /api/messages/:userId - Send a message (enforcing receiver's privacy settings)
router.post("/:userId", requireAuth, async (req, res) => {
  try {
    const peerId = req.params.userId;
    if (!mongoose.Types.ObjectId.isValid(peerId) || peerId === req.user._id.toString()) {
      return res.status(400).json({ error: "Invalid recipient." });
    }

    const { text } = req.body;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: "Message cannot be empty." });
    }

    const recipient = await User.findById(peerId);
    if (!recipient || recipient.isBanned) {
      return res.status(404).json({ error: "Recipient not found." });
    }

    const allowFrom = recipient.privacy?.allowMessagesFrom || "everyone";
    const areFriends = (recipient.connections || []).some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (allowFrom === "friends" && !areFriends && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ error: `${recipient.name} only accepts messages from connected friends.` });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: recipient._id,
      text: String(text).trim(),
    });

    await createNotification({
      recipientId: recipient._id,
      actorId: req.user._id,
      actorName: req.user.name,
      type: "message",
      text: `New message from ${req.user.name}.`,
    });

    res.status(201).json({
      message: {
        id: message._id.toString(),
        senderId: message.sender.toString(),
        receiverId: message.receiver.toString(),
        text: message.text,
        createdAt: message.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to send message." });
  }
});

export default router;
