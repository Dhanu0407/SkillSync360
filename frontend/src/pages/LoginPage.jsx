import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import "./LoginPage.css";
import Logo from "../assets/SkillSyncLogo1.jpeg";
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
          : "/employee/interest";   // 👈 go to interest page first
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="login-background">
      <div className="login-container">
        <div className="login-left">
          <img src={Logo} alt="Illustration" className="illustration-img" />
          <p className="left-text">
            Empowering teams and individuals to grow, connect,
            <br /> and succeed together with Skill Sync360.
          </p>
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
                  color: "#F38C34",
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
                  color: "#F38C34",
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
                  color: "#F38C34",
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
                  color: "#F38C34",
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
            {/* <div className="form-footer">
              <span onClick={() => navigate('/register')} className="link">Create Account</span>
              <span className="link">Forgot Password?</span>
            </div> */}
          </form>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;