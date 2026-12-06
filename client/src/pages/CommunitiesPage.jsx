import { useState } from "react";
import CommunityCard from "../components/CommunityCard";

const CATEGORIES = ["All", "Web Development", "Artificial Intelligence", "Design", "Projects", "Cybersecurity"];

function CommunitiesPage({
  communities,
  searchQuery,
  onCreateCommunity,
  onToggleJoinCommunity,
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError("Community name and description are required.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onCreateCommunity({
        name: name.trim(),
        category,
        description: description.trim(),
      });
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const visibleCommunities = communities.filter((comm) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      comm.name.toLowerCase().includes(q) ||
      comm.category.toLowerCase().includes(q) ||
      comm.description.toLowerCase().includes(q);
    const matchesCat =
      selectedCategory === "All" ||
      comm.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCat;
  });

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Communities</h1>
          <p className="muted-text">
            Join student study circles or start a new community around an interest.
          </p>
        </div>
      </div>

      {/* Create Community Form */}
      <form className="panel form-card" onSubmit={handleSubmit}>
        <h2>Create a Community</h2>
        {error && <div className="form-error">{error}</div>}

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="comm-name">Community Name</label>
            <input
              id="comm-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. DSA Morning Practice"
            />
          </div>

          <div className="form-group">
            <label htmlFor="comm-cat">Category</label>
            <select
              id="comm-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Web Development">Web Development</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Design">Design</option>
              <option value="Projects">Projects</option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="comm-desc">Description</label>
          <textarea
            id="comm-desc"
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will members learn or build together?"
          />
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Creating..." : "Create Community"}
          </button>
        </div>
      </form>

      <div className="filter-chips">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Communities Grid */}
      {visibleCommunities.length === 0 ? (
        <div className="panel empty-state">
          <p>
            {communities.length === 0
              ? "No communities yet. Create the first study community above!"
              : "No communities matched your search or category filter."}
          </p>
        </div>
      ) : (
        <div className="cards-grid-2">
          {visibleCommunities.map((comm) => (
            <CommunityCard
              key={comm.id}
              community={comm}
              onToggleJoin={onToggleJoinCommunity}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CommunitiesPage;
