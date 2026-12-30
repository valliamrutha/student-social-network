# CircleUp – Student Social Networking Platform

CircleUp is a full-stack, interest-based social networking platform for students built with **React (Vite)**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. It helps students discover peers with shared learning interests, share study progress with images and comments, join study communities, collaborate on projects, and chat directly.

---

## Screenshots

| Landing Page | Student Dashboard |
| :---: | :---: |
| ![CircleUp Landing Page](docs/screenshots/landing.png) | ![CircleUp Dashboard](docs/screenshots/dashboard.png) |

| Messaging & Chat | Mobile Responsive View |
| :---: | :---: |
| ![CircleUp Messages](docs/screenshots/messages.png) | ![CircleUp Mobile View](docs/screenshots/mobile.png) |

---

## System Architecture

```mermaid
flowchart LR
  Browser["React + Vite Frontend\n(client/)"] -->|"HTTPS / JSON + Bearer Token\n(VITE_API_URL)"| API["Express.js REST API\n(server/server.js)"]
  API -->|"CORS Allowlist + Auth Middleware\n+ Login Rate Limiter"| Routes["Modular Express Routes\n(auth, users, posts, communities,\nprojects, messages, notifications, uploads, admin)"]
  Routes -->|"Mongoose ODM\n(MONGO_URI)"| DB[("MongoDB\n(circleup)")]
  Routes -->|"Validated Images\n(Magic-Byte Check)"| Uploads["Local File Storage\n(server/uploads/)"]
```

---

## Features & How They Work

1. **Authentication & Session Management:**
   - Students register with email format validation and a strong password policy (8+ characters with uppercase, lowercase, and a number).
   - Passwords are salted with 16 random bytes and hashed with `node:crypto` `scryptSync`, then verified using `crypto.timingSafeEqual`.
   - Login generates a 48-character random opaque session token stored in MongoDB with a 7-day expiration (`sessionExpiresAt`). Repeated login attempts are rate-limited (10 attempts per 15 minutes per IP).
2. **Profiles, Skills, Interests & Avatars:**
   - Students edit their name, major, bio, skills, interests, and upload profile pictures (`PNG`, `JPG`, `WEBP`, `GIF` up to 2 MB).
3. **Discover Students, Follow & Friend Connections:**
   - `GET /api/users` excludes banned accounts and the viewer, applies privacy settings, computes shared interests case-insensitively, and sorts peers by most shared interests.
   - Supports **Follow / Unfollow** as well as **Friend Requests** (Send, Cancel, Accept, Decline, Disconnect).
4. **Learning Posts, Likes, Comments & Image Uploads:**
   - Create, edit, and delete posts with optional uploaded images, topic filtering, likes, and nested comments.
5. **Communities & Project Collaboration:**
   - Create and join/leave study communities; publish student project ideas with required skills and send collaboration requests.
6. **Real-Time Polled Messaging & Notifications:**
   - Persistent notifications for likes, comments, follows, friend requests/accepts, project requests, and messages, with unread counts and "Mark all read".
   - Direct student-to-student chat enforcing the recipient's messaging privacy setting.
7. **Privacy, Account Settings & Admin Moderation:**
   - Configure profile visibility (`public` / `friends`), email visibility (`showEmail`), and messaging permissions (`everyone` / `friends`), change passwords, or delete your account.
   - Admins (`role: "admin"`) access platform statistics, user role/suspension toggles (banning revokes active sessions), and content moderation.

---

## Database Models & Relationships

| Collection / Model | Key Fields & Relationships |
| :--- | :--- |
| **`User`** | `name`, `email` (unique), `password` (`salt:hash`), `role` (`student` \| `admin`), `isBanned`, `major`, `bio`, `avatarUrl`, `skills[]`, `interests[]`, `connections[]` (`ref: User`), `friendRequestsSent[]`, `friendRequestsReceived[]`, `following[]`, `followers[]`, `privacy`, `sessionToken`, `sessionExpiresAt` |
| **`Post`** | `author` (`ref: User`), `authorName`, `authorMajor`, `authorAvatarUrl`, `topic`, `title`, `content`, `imageUrl`, `likes[]` (`ref: User`), `comments[]` (subdocuments with `author`, `text`, `createdAt`) |
| **`Community`** | `name` (unique), `category`, `description`, `createdBy` (`ref: User`), `members[]` (`ref: User`) |
| **`Project`** | `title`, `description`, `category`, `neededSkills[]`, `spotsLeft`, `createdBy` (`ref: User`), `authorName`, `interestedUsers[]` (`ref: User`) |
| **`Notification`** | `recipient` (`ref: User`), `actor` (`ref: User`), `actorName`, `type`, `text`, `read` |
| **`Message`** | `sender` (`ref: User`), `receiver` (`ref: User`), `text`, `read` |

---

## API Endpoint Reference

| Group | Method & Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Server status, DB state, loaded models |
| **Auth** | `POST /api/auth/register` | Public | Register account with strong password & email check |
| | `POST /api/auth/login` | Public | Rate-limited login returning token & user |
| | `POST /api/auth/logout` | Bearer | Clear session token & expiry |
| | `GET /api/auth/me` | Bearer | Restore authenticated user session |
| **Users** | `GET /api/users` | Bearer | List peers sorted by shared interests |
| | `GET /api/users/:id` | Bearer | Fetch single safe profile (privacy-aware) |
| | `PUT /api/users/profile` | Bearer | Update profile fields & avatar URL |
| | `PUT /api/users/settings` | Bearer | Update privacy preferences |
| | `PUT /api/users/password` | Bearer | Verify current password & set new strong password |
| | `DELETE /api/users/account` | Bearer | Delete user & associated data |
| | `POST /api/users/:id/follow` | Bearer | Toggle follow/unfollow |
| | `POST /api/users/:id/friend-request` | Bearer | Send or cancel friend request |
| | `POST /api/users/:id/friend-accept` | Bearer | Accept friend request |
| | `POST /api/users/:id/friend-decline` | Bearer | Decline friend request |
| | `POST /api/users/:id/connect` | Bearer | Mutual connect/disconnect toggle |
| **Posts** | `GET /api/posts` | Bearer | Fetch all learning posts newest-first |
| | `POST /api/posts` | Bearer | Create post (with optional `imageUrl`) |
| | `PUT /api/posts/:id` | Owner | Edit your own post |
| | `DELETE /api/posts/:id` | Owner/Admin | Delete post |
| | `POST /api/posts/:id/like` | Bearer | Toggle like & notify author |
| | `POST /api/posts/:id/comments` | Bearer | Add comment & notify author |
| | `DELETE /api/posts/:id/comments/:commentId` | Owner/Admin | Remove comment |
| **Communities** | `GET /api/communities` | Bearer | List communities & membership status |
| | `POST /api/communities` | Bearer | Create a community |
| | `POST /api/communities/:id/join` | Bearer | Join or leave community |
| **Projects** | `GET /api/projects` | Bearer | List project ideas |
| | `POST /api/projects` | Bearer | Publish project idea |
| | `POST /api/projects/:id/interest` | Bearer | Toggle join request & notify owner |
| **Messages** | `GET /api/messages/conversations` | Bearer | List peers, last message & unread count |
| | `GET /api/messages/:userId` | Bearer | Fetch thread & mark incoming read |
| | `POST /api/messages/:userId` | Bearer | Send message (enforces receiver privacy) |
| **Notifications** | `GET /api/notifications` | Bearer | Fetch latest 30 notifications & unread count |
| | `PUT /api/notifications/read` | Bearer | Mark all notifications read |
| **Uploads** | `POST /api/uploads` | Bearer | Validate magic bytes & save image (<= 2 MB) |
| **Admin** | `GET /api/admin/overview` | Admin | Platform counts, users & content lists |
| | `PATCH /api/admin/users/:id/ban` | Admin | Suspend/restore user & revoke session |
| | `PATCH /api/admin/users/:id/role` | Admin | Toggle `student` / `admin` role |
| | `DELETE /api/admin/(posts\|communities\|projects)/:id` | Admin | Moderate content |

---

## Project Structure

```text
circleup/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Reusable UI cards, Icons, Navbar, Sidebar
│   │   ├── pages/            # Landing, Login, Register, Dashboard, Discover,
│   │   │                     # LearningPosts, Communities, Projects, Messages,
│   │   │                     # Profile, Settings, Admin
│   │   ├── api.js            # Fetch wrapper, token storage, image upload helper
│   │   ├── validation.js     # Shared email, password strength, and tag helpers
│   │   ├── App.jsx           # Hash routing, session restore, state orchestration
│   │   ├── index.css         # Responsive blue-and-white CSS design system
│   │   └── main.jsx
│   ├── tests/
│   │   └── validation.test.js
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── server/
│   ├── models/               # Mongoose schemas: User, Post, Community, Project,
│   │                         # Notification, Message
│   ├── routes/               # Express route modules per domain
│   ├── tests/
│   │   └── api.test.js       # Node built-in test suite covering auth, RBAC, uploads
│   ├── utils/                # Password hashing, rate limiter, auth & notification helpers
│   ├── .env.example
│   ├── makeAdmin.js          # CLI utility to promote a registered user to admin
│   ├── package.json
│   └── server.js             # CORS allowlist, fail-fast DB startup, Express entry
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

---

## Environment Variables

### Backend (`server/.env`)
Copy [server/.env.example](server/.env.example) to `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/circleup
CLIENT_URL=http://localhost:5173
```
- `MONGO_URI`: Local MongoDB URI or MongoDB Atlas connection string.
- `CLIENT_URL`: Comma-separated allowed frontend origins in production (e.g., `https://your-app.vercel.app`).

### Frontend (`client/.env`)
Copy [client/.env.example](client/.env.example) to `client/.env` when pointing to a remote backend:
```env
VITE_API_URL=http://localhost:5000
```

---

## Running & Testing Locally

### 1. Start the Backend
```bash
cd server
npm install
npm run dev
```
*(The server connects to MongoDB before opening port `5000` and exits if the database is unreachable.)*

### 2. Start the Frontend
```bash
cd client
npm install
npm run dev
```
Visit **`http://localhost:5173`**.

### 3. Run Automated Tests & Checks
```bash
# Backend security & API integration tests (uses local MongoDB circleup_test)
cd server
npm test

# Frontend unit tests, linter, and production build
cd ../client
npm test
npm run lint
npm run build
```

### 4. Grant Admin Role to a Registered Account
```bash
cd server
node makeAdmin.js your-email@student.edu
```

---

## Security Design & Known Limitations

- **Token Storage (`localStorage` vs. `HttpOnly` Cookies):** Tokens are stored in `localStorage` and sent via `Authorization: Bearer` headers so separate frontend (`vercel.app`) and backend (`onrender.com`) domains work without third-party cookie blocking. For stricter XSS protection on a unified custom domain, moving tokens to `HttpOnly; Secure; SameSite=Lax` cookies with CSRF protection is recommended.
- **Session Policy:** Each user holds a single active `sessionToken` with a 7-day `sessionExpiresAt` window; logging in from a new device replaces the prior session token, and admin suspension clears it immediately.
- **Uploaded Media (`/uploads`):** Uploaded files are validated by decoded binary magic bytes (PNG/JPEG/GIF/WEBP) and served with `X-Content-Type-Options: nosniff` and directory indexing disabled. Because files are stored locally in `server/uploads/`, ephemeral hosts (like Render's free tier) reset local files on redeploy; moving uploads to signed/private cloud object storage is recommended for scale.
- **Real-Time Updates:** Chat and notifications poll every 4–10 seconds instead of using WebSockets to keep dependencies minimal.
