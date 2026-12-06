import express from "express";
import mongoose from "mongoose";
import Post from "../models/Post.js";
import { requireAuth } from "../utils/auth.js";
import { createNotification } from "../utils/notifications.js";

const router = express.Router();

function formatPost(postDoc, currentUserId) {
  const userIdStr = currentUserId.toString();
  const likesArr = postDoc.likes || [];

  return {
    id: postDoc._id.toString(),
    authorId: postDoc.author.toString(),
    authorName: postDoc.authorName,
    authorMajor: postDoc.authorMajor || "",
    authorAvatarUrl: postDoc.authorAvatarUrl || "",
    topic: postDoc.topic || "General",
    title: postDoc.title,
    content: postDoc.content,
    imageUrl: postDoc.imageUrl || "",
    likes: likesArr.length,
    liked: likesArr.some((id) => id.toString() === userIdStr),
    comments: (postDoc.comments || []).map((c) => ({
      id: c._id.toString(),
      authorId: c.author.toString(),
      authorName: c.authorName,
      authorAvatarUrl: c.authorAvatarUrl || "",
      text: c.text,
      createdAt: c.createdAt,
    })),
    createdAt: postDoc.createdAt,
  };
}

// GET /api/posts - Load learning & social feed posts from MongoDB
router.get("/", requireAuth, async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json({
      posts: posts.map((post) => formatPost(post, req.user._id)),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to load posts." });
  }
});

// POST /api/posts - Create a new learning post (with optional image)
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, topic, content, imageUrl } = req.body;

    if (!title || !String(title).trim() || !content || !String(content).trim()) {
      return res.status(400).json({ error: "Post title and content are required." });
    }

    const post = await Post.create({
      author: req.user._id,
      authorName: req.user.name,
      authorMajor: req.user.major,
      authorAvatarUrl: req.user.avatarUrl || "",
      topic: String(topic || "").trim() || "General",
      title: String(title).trim(),
      content: String(content).trim(),
      imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
    });

    res.status(201).json({ post: formatPost(post, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to create post." });
  }
});

// PUT /api/posts/:id - Edit your own post
router.put("/:id", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "You can only edit your own posts." });
    }

    const { title, content, topic, imageUrl } = req.body;
    if (!title || !String(title).trim() || !content || !String(content).trim()) {
      return res.status(400).json({ error: "Post title and content are required." });
    }

    post.title = String(title).trim();
    post.content = String(content).trim();
    if (topic) post.topic = String(topic).trim();
    if (typeof imageUrl === "string") post.imageUrl = imageUrl.trim();

    await post.save();
    res.json({ post: formatPost(post, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update post." });
  }
});

// DELETE /api/posts/:id - Delete your own post (or admin)
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ error: "You can only delete your own posts." });
    }

    await Post.deleteOne({ _id: post._id });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete post." });
  }
});

// POST /api/posts/:id/like - Toggle like on a post
router.post("/:id/like", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    const userIdStr = req.user._id.toString();
    const index = post.likes.findIndex((id) => id.toString() === userIdStr);

    if (index >= 0) {
      post.likes.splice(index, 1);
    } else {
      post.likes.push(req.user._id);
      await createNotification({
        recipientId: post.author,
        actorId: req.user._id,
        actorName: req.user.name,
        type: "like",
        text: `${req.user.name} liked your post "${post.title}".`,
      });
    }

    await post.save();
    res.json({ post: formatPost(post, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to update like." });
  }
});

// POST /api/posts/:id/comments - Add a comment to a post
router.post("/:id/comments", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID." });
    }

    const { text } = req.body;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: "Comment text cannot be empty." });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    post.comments.push({
      author: req.user._id,
      authorName: req.user.name,
      authorAvatarUrl: req.user.avatarUrl || "",
      text: String(text).trim(),
    });

    await post.save();

    await createNotification({
      recipientId: post.author,
      actorId: req.user._id,
      actorName: req.user.name,
      type: "comment",
      text: `${req.user.name} commented on "${post.title}".`,
    });

    res.status(201).json({ post: formatPost(post, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to add comment." });
  }
});

// DELETE /api/posts/:id/comments/:commentId - Delete a comment
router.delete("/:id/comments/:commentId", requireAuth, async (req, res) => {
  try {
    const { id, commentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ error: "Invalid ID." });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ error: "Post not found." });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }

    const userIdStr = req.user._id.toString();
    const canDelete =
      comment.author.toString() === userIdStr ||
      post.author.toString() === userIdStr ||
      req.user.role === "admin";

    if (!canDelete) {
      return res.status(403).json({ error: "You cannot delete this comment." });
    }

    comment.deleteOne();
    await post.save();

    res.json({ post: formatPost(post, req.user._id) });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete comment." });
  }
});

export default router;
