import { StudentAvatar } from "./Icons";

function StudentCard({
  student,
  onToggleConnect,
  onToggleFollow,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onOpenChat,
  compact = false,
}) {
  const shared = student.sharedInterests || [];

  if (compact) {
    return (
      <div className="student-mini-card">
        <div className="author-row">
          <StudentAvatar
            name={student.name}
            avatarUrl={student.avatarUrl}
            bg={student.avatarBg}
            size={42}
          />
          <div>
            <strong>{student.name}</strong>
            <div className="muted-sm">
              {shared.length > 0
                ? `${shared.length} shared interest${shared.length > 1 ? "s" : ""}`
                : student.major}
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${student.connected ? "btn-outline" : "btn-primary"}`}
          onClick={() => onToggleConnect(student.id)}
        >
          {student.connected ? "Friends" : "Connect"}
        </button>
      </div>
    );
  }

  return (
    <article className="panel student-card">
      <div className="item-card-top">
        <div className="author-row">
          <StudentAvatar
            name={student.name}
            avatarUrl={student.avatarUrl}
            bg={student.avatarBg}
            size={52}
          />
          <div>
            <h3>{student.name}</h3>
            <div className="muted-sm">{student.major}</div>
            <div className="muted-sm">
              {student.followersCount || 0} followers &bull; {student.friendsCount || 0} friends
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${student.isFollowing ? "btn-outline" : "btn-primary"}`}
          onClick={() => onToggleFollow(student.id)}
        >
          {student.isFollowing ? "Following" : "Follow"}
        </button>
      </div>

      {shared.length > 0 && (
        <div className="shared-match-badge">
          Shared interests: {shared.join(", ")}
        </div>
      )}

      <p className="muted-text">
        {student.bio || "Student on CircleUp exploring new skills and projects."}
      </p>

      <div className="tags-row">
        {(student.skills || []).map((skill) => (
          <span key={skill} className="skill-pill">{skill}</span>
        ))}
        {(student.interests || []).map((interest) => (
          <span key={interest} className="interest-pill">{interest}</span>
        ))}
      </div>

      <div className="item-card-actions wrap-actions">
        {student.connected ? (
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => onToggleConnect(student.id)}
          >
            Friends (Disconnect)
          </button>
        ) : student.requestReceived ? (
          <>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onAcceptFriendRequest(student.id)}
            >
              Accept Request
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger-outline"
              onClick={() => onDeclineFriendRequest(student.id)}
            >
              Decline
            </button>
          </>
        ) : (
          <button
            type="button"
            className={`btn btn-sm ${student.requestSent ? "btn-outline" : "btn-primary"}`}
            onClick={() => onSendFriendRequest(student.id)}
          >
            {student.requestSent ? "Request Sent" : "Add Friend"}
          </button>
        )}

        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => onOpenChat(student.id)}
        >
          Message
        </button>
      </div>
    </article>
  );
}

export default StudentCard;
