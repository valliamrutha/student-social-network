import { useState } from "react";
import { resolveAssetUrl } from "../api";
import { StudentAvatar } from "./Icons";

function formatPostTime(isoDate) {
  if (!isoDate) return "";
  const diffMins = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return new Date(isoDate).toLocaleDateString();
}

function PostCard({
  post,
  currentUserId,
  onToggleLike,
  isOwner = false,
  onUpdatePost,
  onDeletePost,
  onAddComment,
  onDeleteComment,
  compact = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editContent, setEditContent] = useState(post.content);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const handleSave = async () => {
    if (!editTitle.trim() || !editContent.trim() || !onUpdatePost) return;
    await onUpdatePost(post.id, {
      title: editTitle.trim(),
      content: editContent.trim(),
      topic: post.topic,
    });
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setEditTitle(post.title);
    setEditContent(post.content);
    setIsEditing(true);
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!commentText.trim() || !onAddComment) return;
    setSubmittingComment(true);
    try {
      await onAddComment(post.id, commentText.trim());
      setCommentText("");
    } finally {
      setSubmittingComment(false);
    }
  };

  const comments = post.comments || [];

  return (
    <article className={compact ? "item-card" : "panel"}>
      <div className="item-card-top">
        <div className="author-row">
          <StudentAvatar
            name={post.authorName}
            avatarUrl={post.authorAvatarUrl}
            size={compact ? 36 : 42}
          />
          <div>
            <strong>{post.authorName}</strong>
            <div className="muted-sm">
              {post.authorMajor} &bull; {formatPostTime(post.createdAt)}
            </div>
          </div>
        </div>
        <span className="pill-tag">{post.topic}</span>
      </div>

      {isEditing ? (
        <div className="edit-box">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
          <textarea
            rows="3"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
          />
          <div className="item-card-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              Save Changes
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3 className={compact ? "" : "post-title"}>{post.title}</h3>
          <p className="muted-text">{post.content}</p>
          {post.imageUrl && (
            <img
              src={resolveAssetUrl(post.imageUrl)}
              alt={post.title}
              className={compact ? "post-image compact" : "post-image"}
            />
          )}
        </>
      )}

      <div className="item-card-actions space-between wrap-actions">
        <div className="owner-actions">
          <button
            type="button"
            className={`action-chip ${post.liked ? "active" : ""}`}
            onClick={() => onToggleLike(post.id)}
          >
            {post.liked ? "Liked" : "Like"} ({post.likes})
          </button>

          {!compact && onAddComment && (
            <button
              type="button"
              className={`action-chip ${showComments ? "active" : ""}`}
              onClick={() => setShowComments(!showComments)}
            >
              Comments ({comments.length})
            </button>
          )}
        </div>

        {isOwner && !isEditing && onUpdatePost && onDeletePost && (
          <div className="owner-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleStartEdit}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => onDeletePost(post.id)}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {!compact && showComments && onAddComment && (
        <div className="comments-section">
          {comments.length === 0 ? (
            <p className="muted-sm">No comments yet. Be the first to reply!</p>
          ) : (
            <div className="comments-list">
              {comments.map((comment) => {
                const canDelete =
                  comment.authorId === currentUserId || isOwner;
                return (
                  <div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <div className="author-row">
                        <StudentAvatar
                          name={comment.authorName}
                          avatarUrl={comment.authorAvatarUrl}
                          size={26}
                        />
                        <strong>{comment.authorName}</strong>
                        <span className="muted-sm">{formatPostTime(comment.createdAt)}</span>
                      </div>
                      {canDelete && onDeleteComment && (
                        <button
                          type="button"
                          className="text-link-btn danger-text"
                          onClick={() => onDeleteComment(post.id, comment.id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <p className="comment-body">{comment.text}</p>
                  </div>
                );
              })}
            </div>
          )}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              placeholder="Write a helpful comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={submittingComment}
            >
              {submittingComment ? "..." : "Reply"}
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
