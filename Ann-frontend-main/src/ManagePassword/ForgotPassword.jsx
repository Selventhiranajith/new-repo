import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // ⬅️ add useNavigate
import axios from "axios";
import logo1 from "../assets/logo1.png";
import logo2 from "../assets/logo2.png";
import "../ManagePassword/ForgotPassword.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ForgotPassword() {
  const [username, setUsername] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate(); // ⬅️ hook for navigation

  // Step 1: request OTP
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!username.trim()) {
      setError("Please enter your email or username.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${BASE}/forgot-password`, { email: username });
      setMessage(res?.data?.message || "If an account exists, an OTP has been sent.");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  // Step 2: verify OTP + reset password
  async function handleReset(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!otp.trim() || !newPassword.trim()) {
      setError("OTP and New Password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${BASE}/reset-password`, {
        email: username,
        otp,
        newPassword,
      });
      setMessage(res?.data?.message || "Password reset successful.");

      // ✅ Redirect to login page after success
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.error || "Invalid OTP or expired.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fp-wrapper">
      <div className="fp-box">
        {/* Left side - form */}
        <div className="fp-left">
          <div className="fp-logo-container">
            <img src={logo1} alt="Logo 1" className="fp-logo" />
            <img src={logo2} alt="Logo 2" className="fp-logo" />
          </div>
          <h1>Task Management</h1>
          <h2>Forgot Password</h2>

          {/* Alerts */}
          {error && <div className="fp-alert error">{error}</div>}
          {message && <div className="fp-alert success">{message}</div>}

          {/* Forms */}
          {step === 1 ? (
            <form onSubmit={handleSubmit} className="fp-form">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your email"
                autoComplete="username"
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="fp-form">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
                required
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                required
              />
              <button type="submit" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          <p className="fp-switch-auth">
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </div>

        {/* Right side - welcome */}
        <div className="fp-right">
          <h1>RESET YOUR PASSWORD</h1>
          <p>Enter your email to receive OTP</p>
        </div>
      </div>
    </div>
  );
}
