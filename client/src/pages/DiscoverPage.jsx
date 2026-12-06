import { useState } from "react";
import StudentCard from "../components/StudentCard";

const FILTERS = [
  "All",
  "Shared Interests",
  "Friends",
  "Following",
  "Requests",
  "React",
  "JavaScript",
  "Python",
  "UI/UX",
];

function DiscoverPage({
  students,
  searchQuery,
  onToggleConnect,
  onToggleFollow,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onOpenChat,
}) {
  const [selectedFilter, setSelectedFilter] = useState("All");

  const filteredStudents = students.filter((student) => {
    const query = searchQuery.trim().toLowerCase();
    const skills = student.skills || [];
    const interests = student.interests || [];
    const shared = student.sharedInterests || [];

    const matchesSearch =
      !query ||
      student.name.toLowerCase().includes(query) ||
      (student.major || "").toLowerCase().includes(query) ||
      skills.some((s) => s.toLowerCase().includes(query)) ||
      interests.some((i) => i.toLowerCase().includes(query));

    let matchesChip = true;
    if (selectedFilter === "Shared Interests") {
      matchesChip = shared.length > 0;
    } else if (selectedFilter === "Friends") {
      matchesChip = Boolean(student.connected);
    } else if (selectedFilter === "Following") {
      matchesChip = Boolean(student.isFollowing);
    } else if (selectedFilter === "Requests") {
      matchesChip = Boolean(student.requestReceived || student.requestSent);
    } else if (selectedFilter !== "All") {
      matchesChip =
        skills.some((s) => s.toLowerCase() === selectedFilter.toLowerCase()) ||
        interests.some((i) => i.toLowerCase().includes(selectedFilter.toLowerCase()));
    }

    return matchesSearch && matchesChip;
  });

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Discover Students</h1>
          <p className="muted-text">
            Find peers by shared interests, follow updates, send friend requests, or start a chat.
          </p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="filter-chips">
        {FILTERS.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`filter-chip ${selectedFilter === chip ? "active" : ""}`}
            onClick={() => setSelectedFilter(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Student Cards Grid */}
      {students.length === 0 ? (
        <div className="panel empty-state">
          <p>
            No other registered students yet. Register another student account to test peer
            discovery, friend requests, and chat!
          </p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="panel empty-state">
          <p>No students matched your current search or filter.</p>
        </div>
      ) : (
        <div className="cards-grid-2">
          {filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onToggleConnect={onToggleConnect}
              onToggleFollow={onToggleFollow}
              onSendFriendRequest={onSendFriendRequest}
              onAcceptFriendRequest={onAcceptFriendRequest}
              onDeclineFriendRequest={onDeclineFriendRequest}
              onOpenChat={onOpenChat}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default DiscoverPage;
