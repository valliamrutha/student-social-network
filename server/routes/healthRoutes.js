import express from "express";
import mongoose from "mongoose";

const router = express.Router();

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

// GET /api/health - Check server and MongoDB status
router.get("/", (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.json({
    ok: true,
    message: "CircleUp Express server is healthy and running!",
    stage: 4,
    database: {
      status: DB_STATES[readyState] || "unknown",
      modelsLoaded: Object.keys(mongoose.models),
    },
  });
});

// POST /api/health/echo - Test sending JSON data to the backend
router.post("/echo", (req, res) => {
  const { name, message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({
      ok: false,
      error: "Please include a non-empty message in the request body.",
    });
  }

  res.status(201).json({
    ok: true,
    reply: `Hello ${name || "Student"}, the server received your message!`,
    received: {
      name: name || "Student",
      message: message.trim(),
    },
  });
});

export default router;
