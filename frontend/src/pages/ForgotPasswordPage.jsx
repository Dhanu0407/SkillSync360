import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import "./LoginPage.css";

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const { data } = await AuthService.forgotPassword(email);
      setMessage(
        data?.message || "🔗 Password reset link has been sent to your email."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to send reset link. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-background">
      <div className="animated-bg-elements">
        <div className="bg-particle bg-particle-1"></div>
        <div className="bg-particle bg-particle-2"></div>
        <div className="bg-particle bg-particle-3"></div>
        <div className="bg-particle bg-particle-4"></div>
        <div className="bg-shape bg-triangle"></div>
        <div className="bg-shape bg-circle"></div>
        <div className="bg-shape bg-square"></div>
        <div className="flow-line flow-line-1"></div>
        <div className="flow-line flow-line-2"></div>
      </div>
      <div className="login-container">
        <div className="login-left"></div>
        <div className="login-right">
          <div className="welcome-badge">Reset Password</div>
          <h2 className="login-title">Forgot your password?</h2>
          <p className="form-subtext">
            Can’t remember your password? Enter your registered email and we’ll guide you through the steps to set a new one.
          </p>
          <form onSubmit={handleSubmit}>
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text login-success">{message}</p>}
            <div className="form-group" style={{ position: "relative" }}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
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

export default ForgotPasswordPage;
