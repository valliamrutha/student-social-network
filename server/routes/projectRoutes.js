import express from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { requireAuth } from "../utils/auth.js";
import { createNotification } from "../utils/notifications.js";

const router = express.Router();

function formatProject(doc, userId) {
  const interestedUsers = doc.interestedUsers || [];
  const userIdStr = userId.toString();
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    category: doc.category || "Web App",
    neededSkills: doc.neededSkills || [],
    spotsLeft: doc.spotsLeft ?? 3,
    author: doc.authorName || "CircleUp Student",
    createdBy: doc.createdBy ? doc.createdBy.toString() : "",
    interestedCount: interestedUsers.length,
    interested: interestedUsers.some((id) => id.toString() === userIdStr),
  };
}

// GET /api/projects - List all project collaboration opportunities
router.get("/", requireAuth, async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json({
      projects: projects.map((p) => formatProject(p, req.user._id)),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load projects." });
  }
});

// POST /api/projects - Publish a new project idea
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, category, neededSkills, description, spotsLeft } = req.body;
    if (!title || !String(title).trim() || !description || !String(description).trim()) {
      return res.status(400).json({ error: "Project title and description are required." });
    }

    const cleanSkills = Array.isArray(neededSkills)
      ? neededSkills.map((s) => String(s).trim()).filter(Boolean)
      : typeof neededSkills === "string"
      ? neededSkills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const project = await Project.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category || "").trim() || "Web App",
      neededSkills: cleanSkills,
      spotsLeft: Number(spotsLeft) > 0 ? Number(spotsLeft) : 3,
      createdBy: req.user._id,
      authorName: req.user.name,
      interestedUsers: [],
    });

    res.status(201).json({ project: formatProject(project, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to publish project." });
  }
});

// POST /api/projects/:id/interest - Toggle request to join a project
router.post("/:id/interest", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid project ID." });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found." });
    }

    const userIdStr = req.user._id.toString();
    const idx = project.interestedUsers.findIndex((id) => id.toString() === userIdStr);
    if (idx >= 0) {
      project.interestedUsers.splice(idx, 1);
    } else {
      project.interestedUsers.push(req.user._id);
      if (project.createdBy) {
        await createNotification({
          recipientId: project.createdBy,
          actorId: req.user._id,
          actorName: req.user.name,
          type: "project",
          text: `${req.user.name} wants to collaborate on "${project.title}".`,
        });
      }
    }

    await project.save();
    res.json({ project: formatProject(project, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update project interest." });
  }
});

export default router;
