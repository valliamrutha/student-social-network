import { resolveAssetUrl } from "../api";

// Simple, reusable SVG icons and illustrations (no external icon library needed)

export function IconHome() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function IconDiscover() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function IconLearning() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export function IconCommunities() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8" />
      <path d="M3.6 15h16.8" />
      <path d="M12 3a13 13 0 0 0 0 18" />
      <path d="M12 3a13 13 0 0 1 0 18" />
    </svg>
  );
}

export function IconCollaborate() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3 6 6 .9-4.5 4.4 1.1 6.2L12 16.5 6.4 19.5l1.1-6.2L3 8.9 9 8z" />
    </svg>
  );
}

export function IconMessages() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function IconProfile() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function IconSettings() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function IconShield() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export function IconLogout() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function IconBell() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function IconMenu() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

// Student Avatar: displays uploaded profile picture or crisp initials circle
export function StudentAvatar({ name = "Student", avatarUrl = "", bg = "#2563eb", size = 44 }) {
  const initials = String(name)
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={resolveAssetUrl(avatarUrl)}
        alt={name}
        className="avatar-img"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="avatar-circle"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        fontSize: Math.round(size * 0.36),
      }}
      aria-label={name}
    >
      {initials || "S"}
    </div>
  );
}

// Hero Illustration SVG for the Landing Page
export function HeroIllustration() {
  return (
    <svg viewBox="0 0 460 340" className="hero-svg" role="img" aria-label="Students collaborating on CircleUp">
      <rect x="20" y="24" width="420" height="292" rx="22" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="2" />
      <rect x="44" y="48" width="230" height="128" rx="14" fill="#ffffff" stroke="#dbeafe" strokeWidth="2" />
      <circle cx="80" cy="84" r="18" fill="#2563eb" />
      <text x="80" y="90" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">AV</text>
      <rect x="110" y="70" width="120" height="12" rx="6" fill="#1e293b" />
      <rect x="110" y="90" width="84" height="9" rx="4.5" fill="#94a3b8" />
      <rect x="64" y="118" width="66" height="24" rx="12" fill="#dbeafe" />
      <text x="97" y="134" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="600">React</text>
      <rect x="138" y="118" width="76" height="24" rx="12" fill="#dbeafe" />
      <text x="176" y="134" textAnchor="middle" fill="#1d4ed8" fontSize="11" fontWeight="600">Node.js</text>

      <rect x="184" y="192" width="232" height="102" rx="14" fill="#ffffff" stroke="#dbeafe" strokeWidth="2" />
      <circle cx="218" cy="226" r="16" fill="#0284c7" />
      <text x="218" y="231" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">SR</text>
      <rect x="246" y="214" width="144" height="10" rx="5" fill="#1e293b" />
      <rect x="246" y="232" width="110" height="8" rx="4" fill="#64748b" />
      <rect x="204" y="256" width="190" height="22" rx="8" fill="#eff6ff" />
      <text x="299" y="271" textAnchor="middle" fill="#2563eb" fontSize="11" fontWeight="600">Project Team: 2 Spots Open</text>

      <rect x="296" y="56" width="120" height="112" rx="14" fill="#2563eb" />
      <circle cx="356" cy="96" r="18" fill="#ffffff" fillOpacity="0.2" />
      <circle cx="356" cy="96" r="9" fill="#ffffff" />
      <text x="356" y="134" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">148+ Peers</text>
      <text x="356" y="152" textAnchor="middle" fill="#dbeafe" fontSize="10">Study Circles</text>

      <path d="M274 112 L296 112" stroke="#2563eb" strokeWidth="2.5" strokeDasharray="4 4" />
      <path d="M150 176 L184 236" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4 4" />
    </svg>
  );
}
