import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import "./LoginPage.css";
import { FaUser, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Admin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await AuthService.login({ email, password, role });
      const redirect =
        user.role === "Admin"
          ? "/admin"
          : user.role === "Manager"
          ? "/manager"
          : "/employee";   // 👈 go to employee dashboard
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="login-background">
      {/* Animated Background Elements */}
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
        <div className="login-left">
        </div>
        <div className="login-right">
          <div className="welcome-badge">Welcome back</div>
          <h2 className="login-title">Login your account</h2>
          <form onSubmit={onSubmit}>
            {error && <p className="error-text">{error}</p>}
            <div className="form-group" style={{ position: "relative" }}>
              <label>Username</label>
              <span
                style={{
                  position: "absolute",
                  left: 10,
                  top: 38,
                  color: "#14b8a6",
                  fontSize: 18,
                  zIndex: 2,
                }}
              >
                <FaUser />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: 36 }}
                placeholder="Enter your email"
              />
            </div>
            <div className="form-group" style={{ position: "relative" }}>
              <label>Password</label>
              <span
                style={{
                  position: "absolute",
                  left: 10,
                  top: 38,
                  color: "#14b8a6",
                  fontSize: 18,
                  zIndex: 2,
                }}
              >
                <FaLock />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: 36, paddingRight: 36 }}
                placeholder="Enter your password"
              />
              <span
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: "absolute",
                  right: 10,
                  top: 38,
                  color: "#14b8a6",
                  fontSize: 18,
                  cursor: "pointer",
                  zIndex: 2,
                }}
                tabIndex={0}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            {/* Role Select */}
            <div className="form-group" style={{ position: "relative" }}>
              <label>Role</label>
              <span
                style={{
                  position: "absolute",
                  left: 10,
                  top: 38,
                  color: "#14b8a6",
                  fontSize: 18,
                  zIndex: 2,
                }}
              >
                <FaUser />
              </span>
              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{ paddingLeft: 36 }}
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
            <div className="form-footer">
              {/* <span onClick={() => navigate('/register')} className="link">Create Account</span> */}
         <span className="link" onClick={() => navigate("/forgot-password")} style={{ cursor: "pointer" }}>
  Forgot Password?
</span>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;