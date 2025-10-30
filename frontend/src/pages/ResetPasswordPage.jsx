import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import "./LoginPage.css";

function ResetPasswordPage() {
  const { token } = useParams(); // get token from URL
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const { data } = await AuthService.resetPassword(token, password);
      setMessage(data?.message || "Password reset successful! Redirecting...");
      setTimeout(() => navigate("/login"), 2500); // Redirect after short delay
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to reset password. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-background">
      <div className="login-container">
        <div className="login-right">
          <div className="welcome-badge">Reset Password</div>
          <h2 className="login-title">Enter your new password</h2>

          <form onSubmit={handleSubmit}>
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter new password"
              />
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm new password"
              />
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            <div className="form-footer">
              <span
                className="link"
                onClick={() => navigate("/login")}
                style={{ cursor: "pointer" }}
              >
                Back to Login
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
