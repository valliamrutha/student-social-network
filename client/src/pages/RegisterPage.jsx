import { useState } from "react";
import { apiRequest } from "../api";
import { isValidEmail, parseCommaTags, validatePasswordStrength } from "../validation";

function RegisterPage({ onRegisterSuccess, onNavigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [major, setMajor] = useState("");
  const [interestsText, setInterestsText] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      setError("Name, email, and password are required.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const interests = parseCommaTags(interestsText);

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          major: major.trim() || "Computer Science Student",
          interests,
          password,
        }),
      });
      onRegisterSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button
          type="button"
          className="auth-back-link"
          onClick={() => onNavigate("landing")}
        >
          &larr; Back to Home
        </button>

        <div className="auth-brand">
          <span className="brand-badge">C</span>
          <span>CircleUp</span>
        </div>

        <h1>Create your student account</h1>
        <p className="auth-subtitle">
          Join CircleUp to connect with peers who share your interests.
        </p>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amrutha Valli"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Student Email</label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@student.edu"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-major">Degree / Year (optional)</label>
            <input
              id="reg-major"
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="e.g. B.Tech CSE • 3rd Year"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-interests">Interests (comma-separated)</label>
            <input
              id="reg-interests"
              type="text"
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="e.g. React, AI, UI Design"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8+ chars (upper, lower, number)"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onNavigate("login")}
          >
            Log in
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
