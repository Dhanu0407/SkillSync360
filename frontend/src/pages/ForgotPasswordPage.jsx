// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import AuthService from "../services/AuthService.js";
// import "./LoginPage.css"; // reuse same styling if you want

// function ForgotPasswordPage() {
//   const navigate = useNavigate();
//   const [email, setEmail] = useState("");
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setMessage("");
//     setError("");
//     setLoading(true);

//     try {
//       const data = await AuthService.forgotPassword(email);
//       setMessage(data.message || "Password reset link sent successfully!");
//     } catch (err) {
//       setError(err?.response?.data?.message || "Failed to send reset link.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login-background">
//       <div className="login-container">
//         <div className="login-right">
//           <div className="welcome-badge">Reset Password</div>
//           <h2 className="login-title">Forgot your password?</h2>
//           <p className="form-subtext">
//             Enter your registered email and we’ll send you a password reset link.
//           </p>

//           <form onSubmit={handleSubmit}>
//             {error && <p className="error-text">{error}</p>}
//             {message && <p className="success-text">{message}</p>}

//             <div className="form-group">
//               <label>Email</label>
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//                 placeholder="Enter your email"
//               />
//             </div>

//             <button className="login-btn" type="submit" disabled={loading}>
//               {loading ? "Sending..." : "Send Reset Link"}
//             </button>

//             <div className="form-footer">
//               <span
//                 className="link"
//                 onClick={() => navigate("/login")}
//                 style={{ cursor: "pointer" }}
//               >
//                 Back to Login
//               </span>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ForgotPasswordPage;


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import "./LoginPage.css"; // reuse same styling if you want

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
      // Call backend API through AuthService
      const { data } = await AuthService.forgotPassword(email);

      // ✅ Display success message
      setMessage(
        data?.message || "🔗 Password reset link has been sent to your email."
      );
    } catch (err) {
      // ❌ Handle error response
      setError(
        err?.response?.data?.message || "Failed to send reset link. Try again."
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
          <h2 className="login-title">Forgot your password?</h2>
          <p className="form-subtext">
            Enter your registered email and we’ll send you a password reset link.
          </p>

          <form onSubmit={handleSubmit}>
            {/* ✅ Show error or success messages */}
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}

            <div className="form-group">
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
