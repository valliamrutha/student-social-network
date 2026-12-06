import express from "express";
import mongoose from "mongoose";
import Community from "../models/Community.js";
import Message from "../models/Message.js";
import Post from "../models/Post.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { formatSafeUser, requireAdmin, requireAuth } from "../utils/auth.js";

const router = express.Router();

// All admin routes require authentication AND admin role
router.use(requireAuth, requireAdmin);

// GET /api/admin/overview - Platform statistics and moderation lists
router.get("/overview", async (req, res) => {
  try {
    const [users, posts, communities, projects, messagesCount] = await Promise.all([
      User.find().select("-password -sessionToken").sort({ createdAt: -1 }),
      Post.find().sort({ createdAt: -1 }).limit(30),
      Community.find().sort({ createdAt: -1 }),
      Project.find().sort({ createdAt: -1 }),
      Message.countDocuments(),
    ]);

    res.json({
      stats: {
        usersCount: users.length,
        postsCount: posts.length,
        communitiesCount: communities.length,
        projectsCount: projects.length,
        messagesCount,
      },
      users: users.map((u) => formatSafeUser(u)),
      posts: posts.map((p) => ({
        id: p._id.toString(),
        title: p.title,
        authorName: p.authorName,
        topic: p.topic,
        createdAt: p.createdAt,
      })),
      communities: communities.map((c) => ({
        id: c._id.toString(),
        name: c.name,
        category: c.category,
        membersCount: (c.members || []).length,
      })),
      projects: projects.map((pr) => ({
        id: pr._id.toString(),
        title: pr.title,
        author: pr.authorName,
        category: pr.category,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load admin overview." });
  }
});

// PATCH /api/admin/users/:id/ban - Suspend or restore a user account
router.patch("/users/:id/ban", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid user ID." });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: "You cannot suspend your own admin account." });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: "User not found." });
    }

    target.isBanned = !target.isBanned;
    if (target.isBanned) {
      target.sessionToken = "";
    }
    await target.save();

    res.json({ user: formatSafeUser(target) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update user status." });
  }
});

// PATCH /api/admin/users/:id/role - Toggle student/admin role
router.patch("/users/:id/role", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid user ID." });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: "You cannot change your own role." });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: "User not found." });
    }

    target.role = target.role === "admin" ? "student" : "admin";
    await target.save();

    res.json({ user: formatSafeUser(target) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update user role." });
  }
});

// DELETE /api/admin/posts/:id - Remove a post
router.delete("/posts/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }
    await Post.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove post." });
  }
});

// DELETE /api/admin/communities/:id - Remove a community
router.delete("/communities/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid community ID." });
    }
    await Community.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove community." });
  }
});

// DELETE /api/admin/projects/:id - Remove a project
router.delete("/projects/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid project ID." });
    }
    await Project.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove project." });
  }
});

export default router;
