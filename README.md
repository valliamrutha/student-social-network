# CircleUp – Student Social Networking Platform

CircleUp is a full-stack interest-based student social networking platform built with **React (Vite)**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Features Implemented
- **Authentication & Security:** Student registration, login, logout, session persistence, salted `scrypt` password hashing (`node:crypto`), and opaque server-verified session tokens.
- **Profiles & Interests:** Editable name, major, bio, skills, interests, and uploaded profile pictures (`server/uploads/`).
- **Student Discovery & Social Graph:** Discover peers sorted by shared interests, filter by skills/interests, Follow/Unfollow, and Send/Accept/Decline friend connection requests.
- **Learning Posts & Social Feed:** Create, edit, and delete posts with optional image uploads, topic filters, likes, and persistent comments.
- **Communities & Project Collaboration:** Create and join/leave study communities; publish project ideas and request to join projects.
- **Messaging & Notifications:** Real-time polled student-to-student chat and persistent MongoDB notifications with unread badges.
- **Privacy, Settings & Admin Moderation:** Profile visibility (`public` / `friends`), messaging privacy, email visibility toggle, password change, account deletion, and an Admin Moderation Panel.

## Project Structure
```text
circleup/
  client/
    src/
      components/
      pages/
      api.js
      App.jsx
      main.jsx
      index.css
  server/
    models/
    routes/
    utils/
    makeAdmin.js
    server.js
  README.md
  .gitignore
```

## Running Locally

### 1. Start the Backend (`server/`)
1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/circleup`) or set `MONGO_URI` in `server/.env` (see `server/.env.example`).
2. Install & run:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   Backend runs at `http://localhost:5000`.

### 2. Start the Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 3. Optional: Grant Admin Access to a Registered Account
```bash
cd server
node makeAdmin.js your-email@student.edu
```
