import express from "express";
import mongoose from "mongoose";
import Community from "../models/Community.js";
import { requireAuth } from "../utils/auth.js";

const router = express.Router();

function formatCommunity(doc, userId) {
  const members = doc.members || [];
  const userIdStr = userId.toString();
  return {
    id: doc._id.toString(),
    name: doc.name,
    category: doc.category,
    description: doc.description,
    members: members.length,
    joined: members.some((id) => id.toString() === userIdStr),
    createdBy: doc.createdBy ? doc.createdBy.toString() : "",
  };
}

// GET /api/communities - List all communities
router.get("/", requireAuth, async (req, res) => {
  try {
    const communities = await Community.find().sort({ createdAt: -1 });
    res.json({
      communities: communities.map((c) => formatCommunity(c, req.user._id)),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load communities." });
  }
});

// POST /api/communities - Create a new community
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, category, description } = req.body;
    if (!name || !String(name).trim() || !description || !String(description).trim()) {
      return res.status(400).json({ error: "Community name and description are required." });
    }

    const existing = await Community.findOne({ name: String(name).trim() });
    if (existing) {
      return res.status(409).json({ error: "A community with this name already exists." });
    }

    const community = await Community.create({
      name: String(name).trim(),
      category: String(category || "").trim() || "Web Development",
      description: String(description).trim(),
      createdBy: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json({ community: formatCommunity(community, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to create community." });
  }
});

// POST /api/communities/:id/join - Join or leave a community
router.post("/:id/join", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid community ID." });
    }

    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ error: "Community not found." });
    }

    const userIdStr = req.user._id.toString();
    const idx = community.members.findIndex((id) => id.toString() === userIdStr);
    if (idx >= 0) {
      community.members.splice(idx, 1);
    } else {
      community.members.push(req.user._id);
    }

    await community.save();
    res.json({ community: formatCommunity(community, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update membership." });
  }
});

export default router;
