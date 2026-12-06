import { useRef, useState } from "react";
import { resolveAssetUrl, uploadImageFile } from "../api";
import PostCard from "../components/PostCard";

const TOPICS = ["All", "React", "JavaScript", "Node.js", "Python", "UI/UX"];

function LearningPostsPage({
  user,
  posts,
  searchQuery,
  onCreatePost,
  onUpdatePost,
  onDeletePost,
  onToggleLike,
  onAddComment,
  onDeleteComment,
}) {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const fileInputRef = useRef(null);

  const handleImagePick = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImageUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Please fill in both the post title and details.");
      return;
    }

    setError("");
    setPublishing(true);
    try {
      await onCreatePost({
        title: title.trim(),
        topic,
        content: content.trim(),
        imageUrl,
      });
      setTitle("");
      setContent("");
      setImageUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const visiblePosts = posts.filter((post) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.topic.toLowerCase().includes(q) ||
      post.authorName.toLowerCase().includes(q);
    const matchesTopic =
      selectedTopic === "All" ||
      post.topic.toLowerCase() === selectedTopic.toLowerCase();

    return matchesSearch && matchesTopic;
  });

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Learning Posts &amp; Feed</h1>
          <p className="muted-text">
            Share study updates, upload project screenshots, and discuss with peers.
          </p>
        </div>
      </div>

      {/* Create Post Form */}
      <form className="panel form-card" onSubmit={handleCreate}>
        <h2>Share a Learning Update</h2>
        {error && <div className="form-error">{error}</div>}

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="post-title">Post Title</label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you build or learn?"
            />
          </div>

          <div className="form-group">
            <label htmlFor="post-topic">Topic</label>
            <select
              id="post-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="React">React</option>
              <option value="JavaScript">JavaScript</option>
              <option value="Node.js">Node.js</option>
              <option value="Python">Python</option>
              <option value="UI/UX">UI/UX</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="post-content">Details</label>
          <textarea
            id="post-content"
            rows="3"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a short summary of your progress..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="post-image">Attach Image (optional, up to 2 MB)</label>
          <div className="upload-row">
            <input
              ref={fileInputRef}
              id="post-image"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleImagePick}
            />
            {imageUrl && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  setImageUrl("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                Remove Image
              </button>
            )}
          </div>
          {uploading && <span className="muted-sm">Uploading image...</span>}
          {imageUrl && (
            <img
              src={resolveAssetUrl(imageUrl)}
              alt="Post attachment preview"
              className="post-image preview"
            />
          )}
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={publishing || uploading}>
            {publishing ? "Publishing..." : "Publish Post"}
          </button>
        </div>
      </form>

      {/* Topic Filter Chips */}
      <div className="filter-chips">
        {TOPICS.map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-chip ${selectedTopic === item ? "active" : ""}`}
            onClick={() => setSelectedTopic(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Posts List */}
      <div className="stack-sm">
        {visiblePosts.length === 0 ? (
          <div className="panel empty-state">
            <p>
              {posts.length === 0
                ? "No learning posts yet. Publish the first update above!"
                : "No posts matched your current search or topic filter."}
            </p>
          </div>
        ) : (
          visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={user.id}
              isOwner={post.authorId === user.id || user.role === "admin"}
              onToggleLike={onToggleLike}
              onUpdatePost={onUpdatePost}
              onDeletePost={onDeletePost}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default LearningPostsPage;
