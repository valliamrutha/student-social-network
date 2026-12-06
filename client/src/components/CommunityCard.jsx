function CommunityCard({ community, onToggleJoin, compact = false }) {
  if (compact) {
    return (
      <div className="student-mini-card">
        <div>
          <strong>{community.name}</strong>
          <div className="muted-sm">
            {community.category} &bull; {community.members} members
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${community.joined ? "btn-outline" : "btn-primary"}`}
          onClick={() => onToggleJoin(community.id)}
        >
          {community.joined ? "Joined" : "Join"}
        </button>
      </div>
    );
  }

  return (
    <article className="panel community-card">
      <div className="item-card-top">
        <span className="pill-tag">{community.category}</span>
        <span className="muted-sm">{community.members} members</span>
      </div>

      <h3>{community.name}</h3>
      <p className="muted-text">{community.description}</p>

      <div className="item-card-actions">
        <button
          type="button"
          className={`btn btn-sm ${community.joined ? "btn-outline" : "btn-primary"}`}
          onClick={() => onToggleJoin(community.id)}
        >
          {community.joined ? "Joined" : "Join Community"}
        </button>
      </div>
    </article>
  );
}

export default CommunityCard;
