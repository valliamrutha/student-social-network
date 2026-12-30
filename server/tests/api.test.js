import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import Community from "../models/Community.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import Post from "../models/Post.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { loginRateLimiter } from "../routes/authRoutes.js";
import { hasValidImageMagicBytes } from "../routes/uploadRoutes.js";
import app, { getAllowedOrigins } from "../server.js";
import {
  hashPassword,
  isValidEmail,
  validatePasswordStrength,
  verifyPassword,
} from "../utils/auth.js";

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/circleup_test";

let server;
let baseUrl;
const createdUploadFiles = [];

async function api(route, options = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe("CircleUp Security & API Test Suite", () => {
  before(async () => {
    await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Community.deleteMany({}),
      Project.deleteMany({}),
      Notification.deleteMany({}),
      Message.deleteMany({}),
    ]);

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    for (const relUrl of createdUploadFiles) {
      const filePath = path.join(process.cwd(), relUrl.replace(/^\//, ""));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Community.deleteMany({}),
      Project.deleteMany({}),
      Notification.deleteMany({}),
      Message.deleteMany({}),
    ]);
    await mongoose.disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it("validates password hashing, email syntax, password policy, and CORS origins", () => {
    const hash = hashPassword("StudentPass1");
    assert.ok(hash.includes(":"));
    assert.equal(verifyPassword("StudentPass1", hash), true);
    assert.equal(verifyPassword("WrongPass1", hash), false);

    assert.equal(isValidEmail("student@college.edu"), true);
    assert.equal(isValidEmail("bad@email"), false);

    assert.notEqual(validatePasswordStrength("short1A"), "");
    assert.notEqual(validatePasswordStrength("alllowercase1"), "");
    assert.equal(validatePasswordStrength("ValidPass1"), "");

    const origins = getAllowedOrigins();
    assert.ok(origins.includes("http://localhost:5173"));
  });

  it("rejects weak passwords, invalid emails, and enforces login rate limiting", async () => {
    const badEmail = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Bad Email",
        email: "invalid@",
        password: "ValidPass1",
      }),
    });
    assert.equal(badEmail.status, 400);

    const weakPw = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Weak Pass",
        email: "weak@student.edu",
        password: "123",
      }),
    });
    assert.equal(weakPw.status, 400);

    loginRateLimiter.clear();
    for (let i = 0; i < 10; i++) {
      const attempt = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "nobody@student.edu",
          password: "WrongPassword1",
        }),
      });
      assert.equal(attempt.status, 401);
    }

    const blocked = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "nobody@student.edu",
        password: "WrongPassword1",
      }),
    });
    assert.equal(blocked.status, 429);
    loginRateLimiter.clear();
  });

  it("validates image magic bytes and rejects disguised non-image payloads", async () => {
    const reg = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Upload Tester",
        email: "upload@student.edu",
        password: "ValidPass1",
      }),
    });
    assert.equal(reg.status, 201);

    const fakeBase64 = Buffer.from("not-really-a-png-file-at-all").toString("base64");
    const fakeUpload = await api("/api/uploads", {
      method: "POST",
      headers: { Authorization: `Bearer ${reg.data.token}` },
      body: JSON.stringify({ dataUrl: `data:image/png;base64,${fakeBase64}` }),
    });
    assert.equal(fakeUpload.status, 400);
    assert.equal(hasValidImageMagicBytes(Buffer.from("hello world 12345"), "image/png"), false);

    const tinyPng =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const realUpload = await api("/api/uploads", {
      method: "POST",
      headers: { Authorization: `Bearer ${reg.data.token}` },
      body: JSON.stringify({ dataUrl: tinyPng }),
    });
    assert.equal(realUpload.status, 201);
    assert.ok(realUpload.data.url.startsWith("/uploads/"));
    createdUploadFiles.push(realUpload.data.url);
  });

  it("handles profile updates, friend requests, privacy, posts RBAC, expired sessions, and admin access", async () => {
    const alice = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Alice Test",
        email: "alice@student.edu",
        password: "ValidPass1",
        interests: ["React"],
      }),
    });
    const bob = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Bob Test",
        email: "bob@student.edu",
        password: "ValidPass1",
        interests: ["React"],
      }),
    });

    // Profile update
    const profUpdate = await api("/api/users/profile", {
      method: "PUT",
      headers: { Authorization: `Bearer ${alice.data.token}` },
      body: JSON.stringify({
        name: "Alice Updated",
        major: "CSE",
        bio: "Test bio",
        skills: ["React"],
        interests: ["React", "AI"],
      }),
    });
    assert.equal(profUpdate.status, 200);
    assert.equal(profUpdate.data.user.name, "Alice Updated");

    // Privacy: Alice sets allowMessagesFrom = friends
    const privRes = await api("/api/users/settings", {
      method: "PUT",
      headers: { Authorization: `Bearer ${alice.data.token}` },
      body: JSON.stringify({ allowMessagesFrom: "friends" }),
    });
    assert.equal(privRes.status, 200);

    // Non-friend message blocked (403)
    const blockedMsg = await api(`/api/messages/${alice.data.user.id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${bob.data.token}` },
      body: JSON.stringify({ text: "Hello?" }),
    });
    assert.equal(blockedMsg.status, 403);

    // Friend request -> accept -> message allowed (201)
    const reqRes = await api(`/api/users/${bob.data.user.id}/friend-request`, {
      method: "POST",
      headers: { Authorization: `Bearer ${alice.data.token}` },
    });
    assert.equal(reqRes.status, 200);

    const accRes = await api(`/api/users/${alice.data.user.id}/friend-accept`, {
      method: "POST",
      headers: { Authorization: `Bearer ${bob.data.token}` },
    });
    assert.equal(accRes.status, 200);

    const allowedMsg = await api(`/api/messages/${alice.data.user.id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${bob.data.token}` },
      body: JSON.stringify({ text: "Now we are friends!" }),
    });
    assert.equal(allowedMsg.status, 201);

    // Posts RBAC: Bob cannot edit Alice's post (403)
    const postRes = await api("/api/posts", {
      method: "POST",
      headers: { Authorization: `Bearer ${alice.data.token}` },
      body: JSON.stringify({ title: "Auth Note", content: "Details", topic: "React" }),
    });
    assert.equal(postRes.status, 201);

    const forbiddenEdit = await api(`/api/posts/${postRes.data.post.id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${bob.data.token}` },
      body: JSON.stringify({ title: "Hacked", content: "Nope" }),
    });
    assert.equal(forbiddenEdit.status, 403);

    // Invalid ID returns 400
    const badId = await api("/api/users/not-an-id", {
      headers: { Authorization: `Bearer ${alice.data.token}` },
    });
    assert.equal(badId.status, 400);

    // Admin RBAC: Student gets 403, promoted admin gets 200
    const nonAdmin = await api("/api/admin/overview", {
      headers: { Authorization: `Bearer ${alice.data.token}` },
    });
    assert.equal(nonAdmin.status, 403);

    await User.updateOne({ _id: alice.data.user.id }, { role: "admin" });
    const adminOk = await api("/api/admin/overview", {
      headers: { Authorization: `Bearer ${alice.data.token}` },
    });
    assert.equal(adminOk.status, 200);

    // Expired session returns 401
    await User.updateOne(
      { _id: bob.data.user.id },
      { sessionExpiresAt: new Date(Date.now() - 60_000) }
    );
    const expiredSession = await api("/api/auth/me", {
      headers: { Authorization: `Bearer ${bob.data.token}` },
    });
    assert.equal(expiredSession.status, 401);
  });
});
