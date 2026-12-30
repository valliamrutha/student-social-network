import express from "express";
import mongoose from "mongoose";
import Community from "../models/Community.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import Post from "../models/Post.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import {
  formatSafeUser,
  hashPassword,
  requireAuth,
  validatePasswordStrength,
  verifyPassword,
} from "../utils/auth.js";
import { createNotification } from "../utils/notifications.js";

const router = express.Router();

const AVATAR_COLORS = ["#2563eb", "#1d4ed8", "#0284c7", "#0369a1"];

function cleanTagList(input) {
  const items = Array.isArray(input)
    ? input
    : typeof input === "string"
    ? input.split(",")
    : [];

  const unique = [];
  const seen = new Set();

  for (const item of items) {
    const trimmed = String(item).trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      unique.push(trimmed);
    }
  }
  return unique;
}

function getSharedInterests(currentUserInterests, otherInterests) {
  const myInterestSet = new Set(
    (currentUserInterests || []).map((item) => item.trim().toLowerCase())
  );
  return (otherInterests || []).filter((item) =>
    myInterestSet.has(item.trim().toLowerCase())
  );
}

function formatPeerCard(studentDoc, currentUser, index = 0) {
  const safe = formatSafeUser(studentDoc, { includePrivate: false });
  const idStr = safe.id;

  const connectedIds = new Set((currentUser.connections || []).map((id) => id.toString()));
  const followingIds = new Set((currentUser.following || []).map((id) => id.toString()));
  const sentIds = new Set((currentUser.friendRequestsSent || []).map((id) => id.toString()));
  const receivedIds = new Set(
    (currentUser.friendRequestsReceived || []).map((id) => id.toString())
  );

  const isConnected = connectedIds.has(idStr);
  const isAdmin = currentUser.role === "admin";
  const isPrivateRestricted =
    safe.privacy.profileVisibility === "friends" && !isConnected && !isAdmin;

  const sharedInterests = getSharedInterests(currentUser.interests, safe.interests);

  return {
    ...safe,
    avatarBg: AVATAR_COLORS[index % AVATAR_COLORS.length],
    bio: isPrivateRestricted ? "This student's full bio is visible to friends only." : safe.bio,
    skills: isPrivateRestricted ? [] : safe.skills,
    email: isPrivateRestricted ? undefined : safe.email,
    isPrivateRestricted,
    connected: isConnected,
    isFollowing: followingIds.has(idStr),
    requestSent: sentIds.has(idStr),
    requestReceived: receivedIds.has(idStr),
    sharedInterests,
  };
}

// GET /api/users - Get other active students sorted by shared interests
router.get("/", requireAuth, async (req, res) => {
  try {
    const students = await User.find({
      _id: { $ne: req.user._id },
      isBanned: { $ne: true },
    })
      .select("-password -sessionToken")
      .sort({ createdAt: -1 });

    const formatted = students.map((student, index) =>
      formatPeerCard(student, req.user, index)
    );

    formatted.sort((a, b) => b.sharedInterests.length - a.sharedInterests.length);

    res.json({ students: formatted });
  } catch (error) {
    res.status(500).json({ error: "Failed to load student profiles." });
  }
});

// PUT /api/users/profile - Update profile fields & profile picture
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { name, major, bio, skills, interests, avatarUrl } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Name is required." });
    }

    req.user.name = String(name).trim();
    req.user.major = String(major || "").trim() || "Computer Science Student";
    req.user.bio = String(bio || "").trim();
    req.user.skills = cleanTagList(skills);
    req.user.interests = cleanTagList(interests);
    if (typeof avatarUrl === "string") {
      req.user.avatarUrl = avatarUrl.trim();
    }

    await req.user.save();

    // Keep author metadata on the user's posts in sync
    await Post.updateMany(
      { author: req.user._id },
      {
        authorName: req.user.name,
        authorMajor: req.user.major,
        authorAvatarUrl: req.user.avatarUrl,
      }
    );

    res.json({ user: formatSafeUser(req.user) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update profile." });
  }
});

// PUT /api/users/settings - Update privacy settings
router.put("/settings", requireAuth, async (req, res) => {
  try {
    const { profileVisibility, showEmail, allowMessagesFrom } = req.body;

    if (profileVisibility && !["public", "friends"].includes(profileVisibility)) {
      return res.status(400).json({ error: "Invalid profile visibility option." });
    }

    if (allowMessagesFrom && !["everyone", "friends"].includes(allowMessagesFrom)) {
      return res.status(400).json({ error: "Invalid messaging privacy option." });
    }

    req.user.privacy = {
      profileVisibility:
        profileVisibility || req.user.privacy?.profileVisibility || "public",
      showEmail:
        typeof showEmail === "boolean" ? showEmail : Boolean(req.user.privacy?.showEmail),
      allowMessagesFrom:
        allowMessagesFrom || req.user.privacy?.allowMessagesFrom || "everyone",
    };

    await req.user.save();
    res.json({ user: formatSafeUser(req.user) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update privacy settings." });
  }
});

// PUT /api/users/password - Change account password securely
router.put("/password", requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ error: "Current password and new password are required." });
    }

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    if (!verifyPassword(currentPassword, req.user.password)) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    req.user.password = hashPassword(newPassword);
    await req.user.save();

    res.json({ ok: true, message: "Password updated successfully." });
  } catch (error) {
    res.status(500).json({ error: "Failed to update password." });
  }
});

// DELETE /api/users/account - Permanently delete user account after password confirmation
router.delete("/account", requireAuth, async (req, res) => {
  try {
    const { password } = req.body || {};

    if (!password || !verifyPassword(password, req.user.password)) {
      return res.status(401).json({ error: "Please enter your valid password to delete your account." });
    }

    const userId = req.user._id;

    await Promise.all([
      Post.deleteMany({ author: userId }),
      Notification.deleteMany({ $or: [{ recipient: userId }, { actor: userId }] }),
      Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] }),
      Community.updateMany({}, { $pull: { members: userId } }),
      Project.updateMany({}, { $pull: { interestedUsers: userId } }),
      User.updateMany(
        {},
        {
          $pull: {
            connections: userId,
            followers: userId,
            following: userId,
            friendRequestsSent: userId,
            friendRequestsReceived: userId,
          },
        }
      ),
      User.deleteOne({ _id: userId }),
    ]);

    res.json({ ok: true, message: "Account deleted successfully." });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete account." });
  }
});

// GET /api/users/:id - Get a single student's safe profile
router.get("/:id", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const student = await User.findById(req.params.id).select("-password -sessionToken");
    if (!student || student.isBanned) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ user: formatPeerCard(student, req.user) });
  } catch (error) {
    res.status(500).json({ error: "Failed to load student profile." });
  }
});

// POST /api/users/:id/follow - Follow or unfollow a student
router.post("/:id/follow", requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId) || targetId === req.user._id.toString()) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser || targetUser.isBanned) {
      return res.status(404).json({ error: "Student not found." });
    }

    const idx = req.user.following.findIndex((id) => id.toString() === targetId);
    let isFollowing = false;

    if (idx >= 0) {
      req.user.following.splice(idx, 1);
      targetUser.followers = targetUser.followers.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      isFollowing = false;
    } else {
      req.user.following.push(targetUser._id);
      if (!targetUser.followers.some((id) => id.toString() === req.user._id.toString())) {
        targetUser.followers.push(req.user._id);
      }
      isFollowing = true;

      await createNotification({
        recipientId: targetUser._id,
        actorId: req.user._id,
        actorName: req.user.name,
        type: "follow",
        text: `${req.user.name} started following you.`,
      });
    }

    await Promise.all([req.user.save(), targetUser.save()]);

    res.json({
      isFollowing,
      targetFollowersCount: targetUser.followers.length,
      user: formatSafeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update follow status." });
  }
});

// POST /api/users/:id/friend-request - Send or cancel a friend request
router.post("/:id/friend-request", requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId) || targetId === req.user._id.toString()) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser || targetUser.isBanned) {
      return res.status(404).json({ error: "Student not found." });
    }

    const alreadyFriends = req.user.connections.some((id) => id.toString() === targetId);
    if (alreadyFriends) {
      return res.status(400).json({ error: "You are already friends." });
    }

    const alreadySent = req.user.friendRequestsSent.some((id) => id.toString() === targetId);
    let requestSent = false;

    if (alreadySent) {
      req.user.friendRequestsSent = req.user.friendRequestsSent.filter(
        (id) => id.toString() !== targetId
      );
      targetUser.friendRequestsReceived = targetUser.friendRequestsReceived.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      requestSent = false;
    } else {
      req.user.friendRequestsSent.push(targetUser._id);
      if (
        !targetUser.friendRequestsReceived.some(
          (id) => id.toString() === req.user._id.toString()
        )
      ) {
        targetUser.friendRequestsReceived.push(req.user._id);
      }
      requestSent = true;

      await createNotification({
        recipientId: targetUser._id,
        actorId: req.user._id,
        actorName: req.user.name,
        type: "friend_request",
        text: `${req.user.name} sent you a friend connection request.`,
      });
    }

    await Promise.all([req.user.save(), targetUser.save()]);

    res.json({
      requestSent,
      user: formatSafeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to process friend request." });
  }
});

// POST /api/users/:id/friend-accept - Accept a friend request
router.post("/:id/friend-accept", requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser || targetUser.isBanned) {
      return res.status(404).json({ error: "Student not found." });
    }

    req.user.friendRequestsReceived = req.user.friendRequestsReceived.filter(
      (id) => id.toString() !== targetId
    );
    targetUser.friendRequestsSent = targetUser.friendRequestsSent.filter(
      (id) => id.toString() !== req.user._id.toString()
    );

    if (!req.user.connections.some((id) => id.toString() === targetId)) {
      req.user.connections.push(targetUser._id);
    }
    if (!targetUser.connections.some((id) => id.toString() === req.user._id.toString())) {
      targetUser.connections.push(req.user._id);
    }

    await Promise.all([req.user.save(), targetUser.save()]);

    await createNotification({
      recipientId: targetUser._id,
      actorId: req.user._id,
      actorName: req.user.name,
      type: "friend_accept",
      text: `${req.user.name} accepted your friend connection request.`,
    });

    res.json({
      connected: true,
      user: formatSafeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to accept friend request." });
  }
});

// POST /api/users/:id/friend-decline - Decline a friend request
router.post("/:id/friend-decline", requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    const targetUser = await User.findById(targetId);
    req.user.friendRequestsReceived = req.user.friendRequestsReceived.filter(
      (id) => id.toString() !== targetId
    );
    await req.user.save();

    if (targetUser) {
      targetUser.friendRequestsSent = targetUser.friendRequestsSent.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      await targetUser.save();
    }

    res.json({ ok: true, user: formatSafeUser(req.user) });
  } catch (error) {
    res.status(500).json({ error: "Failed to decline friend request." });
  }
});

// POST /api/users/:id/connect - Mutual friend connect/disconnect toggle
router.post("/:id/connect", requireAuth, async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ error: "Invalid student ID." });
    }

    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ error: "You cannot connect with yourself." });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser || targetUser.isBanned) {
      return res.status(404).json({ error: "Student not found." });
    }

    const existingIndex = req.user.connections.findIndex(
      (id) => id.toString() === targetId
    );

    let connected = false;
    if (existingIndex >= 0) {
      req.user.connections.splice(existingIndex, 1);
      targetUser.connections = targetUser.connections.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      connected = false;
    } else {
      req.user.connections.push(targetUser._id);
      if (!targetUser.connections.some((id) => id.toString() === req.user._id.toString())) {
        targetUser.connections.push(req.user._id);
      }
      req.user.friendRequestsReceived = req.user.friendRequestsReceived.filter(
        (id) => id.toString() !== targetId
      );
      req.user.friendRequestsSent = req.user.friendRequestsSent.filter(
        (id) => id.toString() !== targetId
      );
      targetUser.friendRequestsReceived = targetUser.friendRequestsReceived.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      targetUser.friendRequestsSent = targetUser.friendRequestsSent.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      connected = true;
    }

    await Promise.all([req.user.save(), targetUser.save()]);

    res.json({
      connected,
      user: formatSafeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update connection." });
  }
});

export default router;
