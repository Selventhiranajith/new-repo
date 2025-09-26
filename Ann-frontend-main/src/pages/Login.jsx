// src/Pages/LoginPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaSignInAlt, FaEye, FaEyeSlash } from "react-icons/fa";
import logo1 from "../assets/logo1.png";
import logo2 from "../assets/logo2.png";
import { useUser } from "../context/UserContext";
import "../styles/Login.css"; // ✅ separate login CSS

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useUser();

  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/login", {
        UserName: email,
        Password: pwd,
      });

      const userData = {
        UserId: res?.data?.UserId,
        UserName: res?.data?.UserName,
        FullName: res?.data?.FullName,
        Role: res?.data?.RoleName,
      };

      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      if (userData.Role === "Admin") navigate("/dashboard");
      else if (userData.Role === "Member") navigate("/member-dashboard");
      else alert("Unknown role, please contact support.");
    } catch (err) {
      console.error("Login error:", err);
      alert("Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-box">
        {/* Left side - form */}
        <div className="login-left">
          <div className="login-logo-container">
            <img src={logo1} alt="Logo 1" className="login-logo" />
            <img src={logo2} alt="Logo 2" className="login-logo" />
          </div>
          <h1>Task Management</h1>
          <h2>Login</h2>

          <form onSubmit={handleSubmit} className="login-form">
            <input
              type="email"
              placeholder="Username / Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="login-password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                required
              />
              <span
                className="login-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="submit" disabled={loading}>
              <FaSignInAlt className="login-icon" />
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="login-switch-auth">
            Don’t have an account? <Link to="/signup">Sign Up</Link>
          </p>
          <p className="login-switch-auth">
            Forgot your password? <Link to="/forgot-password">Reset</Link>
          </p>
        </div>

        {/* Right side - welcome */}
        <div className="login-right">
          <h1>WELCOME BACK!</h1>
          <p>Our task management app</p>
        </div>
      </div>
    </div>
  );
}
