import { useState } from "react";
import { uploadImageFile } from "../api";
import { StudentAvatar } from "../components/Icons";

function ProfilePage({ user, onUpdateProfile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [major, setMajor] = useState(user.major);
  const [bio, setBio] = useState(user.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [skillsText, setSkillsText] = useState((user.skills || []).join(", "));
  const [interestsText, setInterestsText] = useState((user.interests || []).join(", "));
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const handleToggleEdit = () => {
    setError("");
    setSavedMessage("");
    if (!isEditing) {
      setName(user.name || "");
      setMajor(user.major || "");
      setBio(user.bio || "");
      setAvatarUrl(user.avatarUrl || "");
      setSkillsText((user.skills || []).join(", "));
      setInterestsText((user.interests || []).join(", "));
    }
    setIsEditing(!isEditing);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadImageFile(file);
      setAvatarUrl(uploadedUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Full name cannot be empty.");
      return;
    }

    const parseTags = (text) =>
      text
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    setError("");
    setSavedMessage("");
    setSaving(true);

    try {
      await onUpdateProfile({
        name: name.trim(),
        major: major.trim() || "Computer Science Student",
        bio: bio.trim(),
        avatarUrl,
        skills: parseTags(skillsText),
        interests: parseTags(interestsText),
      });
      setIsEditing(false);
      setSavedMessage("Profile updated and saved to MongoDB!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Your Profile</h1>
          <p className="muted-text">
            Manage your profile picture, bio, skills, and learning interests.
          </p>
        </div>

        <button type="button" className="btn btn-outline" onClick={handleToggleEdit}>
          {isEditing ? "Cancel Edit" : "Edit Profile"}
        </button>
      </div>

      {savedMessage && <div className="form-success">{savedMessage}</div>}
      {error && <div className="form-error">{error}</div>}

      {/* Profile Header Card */}
      <section className="panel profile-hero-card">
        <div className="item-card-top wrap-actions">
          <div className="author-row">
            <StudentAvatar
              name={user.name}
              avatarUrl={isEditing ? avatarUrl : user.avatarUrl}
              bg={user.avatarBg}
              size={74}
            />
            <div>
              <h2>{user.name}</h2>
              <div className="muted-text">{user.major}</div>
              <div className="muted-sm">{user.email}</div>
            </div>
          </div>

          <div className="profile-stats-row">
            <div className="stat-box">
              <strong>{user.friendsCount ?? (user.connections || []).length}</strong>
              <span>Friends</span>
            </div>
            <div className="stat-box">
              <strong>{user.followersCount ?? (user.followers || []).length}</strong>
              <span>Followers</span>
            </div>
            <div className="stat-box">
              <strong>{user.followingCount ?? (user.following || []).length}</strong>
              <span>Following</span>
            </div>
          </div>
        </div>
      </section>

      {isEditing ? (
        <form className="panel form-card" onSubmit={handleSave}>
          <h2>Edit Profile Information</h2>

          <div className="form-group">
            <label htmlFor="prof-avatar">Profile Picture (PNG, JPG, WEBP up to 2 MB)</label>
            <div className="upload-row">
              <input
                id="prof-avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarChange}
              />
              {avatarUrl && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => setAvatarUrl("")}
                >
                  Remove Photo
                </button>
              )}
            </div>
            {uploadingImage && <span className="muted-sm">Uploading image...</span>}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-major">Major / Year</label>
              <input
                id="prof-major"
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prof-bio">Bio</label>
            <textarea
              id="prof-bio"
              rows="3"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other students what you are studying or building..."
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="prof-skills">Skills (comma-separated)</label>
              <input
                id="prof-skills"
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. HTML, CSS, JavaScript, React"
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-interests">Interests (comma-separated)</label>
              <input
                id="prof-interests"
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                placeholder="e.g. Web Development, UI Design, AI"
              />
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={saving || uploadingImage}>
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      ) : (
        <div className="cards-grid-2">
          <section className="panel">
            <h3>About Me</h3>
            <p className="muted-text">
              {user.bio ? user.bio : "No bio added yet. Click Edit Profile to introduce yourself."}
            </p>
          </section>

          <section className="panel">
            <h3>Skills &amp; Interests</h3>
            <div className="profile-tags-block">
              <div className="muted-sm">Skills</div>
              <div className="tags-row">
                {(user.skills || []).length === 0 ? (
                  <span className="muted-sm">No skills added yet.</span>
                ) : (
                  user.skills.map((skill) => (
                    <span key={skill} className="skill-pill">{skill}</span>
                  ))
                )}
              </div>
            </div>

            <div className="profile-tags-block">
              <div className="muted-sm">Interests</div>
              <div className="tags-row">
                {(user.interests || []).length === 0 ? (
                  <span className="muted-sm">No interests added yet.</span>
                ) : (
                  user.interests.map((interest) => (
                    <span key={interest} className="interest-pill">{interest}</span>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;
