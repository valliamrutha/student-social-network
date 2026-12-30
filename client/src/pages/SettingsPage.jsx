import { useState } from "react";
import { apiRequest } from "../api";
import { validatePasswordStrength } from "../validation";

function SettingsPage({ user, onUserUpdated, onAccountDeleted }) {
  const [profileVisibility, setProfileVisibility] = useState(
    user.privacy?.profileVisibility || "public"
  );
  const [showEmail, setShowEmail] = useState(Boolean(user.privacy?.showEmail));
  const [allowMessagesFrom, setAllowMessagesFrom] = useState(
    user.privacy?.allowMessagesFrom || "everyone"
  );
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [privacyMsg, setPrivacyMsg] = useState("");
  const [privacyError, setPrivacyError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleSavePrivacy = async (event) => {
    event.preventDefault();
    setPrivacyMsg("");
    setPrivacyError("");
    setSavingPrivacy(true);

    try {
      const data = await apiRequest("/api/users/settings", {
        method: "PUT",
        body: JSON.stringify({
          profileVisibility,
          showEmail,
          allowMessagesFrom,
        }),
      });
      onUserUpdated(data.user);
      setPrivacyMsg("Privacy preferences saved!");
    } catch (err) {
      setPrivacyError(err.message);
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPwMsg("");
    setPwError("");

    if (!currentPassword || !newPassword) {
      setPwError("Please fill in your current and new password.");
      return;
    }
    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      setPwError(passwordError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }

    setSavingPw(true);
    try {
      await apiRequest("/api/users/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated successfully!");
    } catch (err) {
      setPwError(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError("");
    if (!deletePassword) {
      setDeleteError("Enter your password to confirm account deletion.");
      return;
    }

    setDeletingAccount(true);
    try {
      await apiRequest("/api/users/account", {
        method: "DELETE",
        body: JSON.stringify({ password: deletePassword }),
      });
      onAccountDeleted();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-title-bar">
        <div>
          <h1>Privacy &amp; Account Settings</h1>
          <p className="muted-text">
            Control who can view your profile, send you messages, and manage account security.
          </p>
        </div>
      </div>

      {/* Privacy Settings */}
      <form className="panel form-card" onSubmit={handleSavePrivacy}>
        <h2>Privacy Controls</h2>
        {privacyMsg && <div className="form-success">{privacyMsg}</div>}
        {privacyError && <div className="form-error">{privacyError}</div>}

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="set-visibility">Profile Visibility</label>
            <select
              id="set-visibility"
              value={profileVisibility}
              onChange={(e) => setProfileVisibility(e.target.value)}
            >
              <option value="public">Public (All CircleUp Students)</option>
              <option value="friends">Friends Only (Hide bio &amp; skills from others)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="set-messages">Who Can Message You</label>
            <select
              id="set-messages"
              value={allowMessagesFrom}
              onChange={(e) => setAllowMessagesFrom(e.target.value)}
            >
              <option value="everyone">Everyone on CircleUp</option>
              <option value="friends">Connected Friends Only</option>
            </select>
          </div>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showEmail}
            onChange={(e) => setShowEmail(e.target.checked)}
          />
          <span>Allow other students to see my student email address</span>
        </label>

        <div>
          <button type="submit" className="btn btn-primary" disabled={savingPrivacy}>
            {savingPrivacy ? "Saving..." : "Save Privacy Settings"}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form className="panel form-card" onSubmit={handleChangePassword}>
        <h2>Change Password</h2>
        {pwMsg && <div className="form-success">{pwMsg}</div>}
        {pwError && <div className="form-error">{pwError}</div>}

        <div className="form-group">
          <label htmlFor="pw-current">Current Password</label>
          <input
            id="pw-current"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="pw-new">New Password</label>
            <input
              id="pw-new"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="pw-confirm">Confirm New Password</label>
            <input
              id="pw-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={savingPw}>
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <form className="panel form-card danger-panel" onSubmit={handleDeleteAccount}>
        <h2>Delete Account</h2>
        <p className="muted-text">
          Permanently delete your CircleUp account, posts, messages, and connections. This cannot be undone.
        </p>
        {deleteError && <div className="form-error">{deleteError}</div>}

        <div className="form-group">
          <label htmlFor="del-pw">Confirm with Password</label>
          <input
            id="del-pw"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter your current password"
          />
        </div>

        <div>
          <button type="submit" className="btn btn-danger-outline" disabled={deletingAccount}>
            {deletingAccount ? "Deleting..." : "Delete My Account"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SettingsPage;
