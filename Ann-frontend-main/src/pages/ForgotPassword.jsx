import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
//import "../styles/Forgot.css";
import logo1 from "../assets/logo1.png";
import logo2 from "../assets/logo2.png";

const BASE = "http://localhost:5000"; // Change if backend runs on a different port

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 2 (OTP + New Password)
  const [otp, setOtp] = useState(Array(6).fill(""));
  const otpRefs = useRef([]);
  const [pwd, setPwd] = useState("");
  const [cpwd, setCpwd] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  function handleOtpChange(i, val) {
    const v = val.replace(/\D/g, "").slice(0, 1);
    const next = [...otp];
    next[i] = v;
    setOtp(next);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  }

  function handleOtpPaste(e) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    const next = Array(6).fill("");
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setOtp(next);
    otpRefs.current[Math.min(text.length - 1, 5)]?.focus();
    e.preventDefault();
  }

  async function handleRequestCode(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${BASE}/forgot-password`, { email });
      alert("If the email exists, a 6-digit code has been sent.");
      setStep(2);
      setCountdown(60);
    } catch (err) {
      console.error(err);
      alert("Could not send code. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) return alert("Enter the 6-digit code.");
    if (pwd.length < 6) return alert("Password must be at least 6 characters.");
    if (pwd !== cpwd) return alert("Passwords do not match.");

    setLoading(true);
    try {
      await axios.post(`${BASE}/reset-password`, {
        email,
        otp: code,
        newPassword: pwd,
      });
      alert("Password updated successfully. Please login.");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Reset failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <div className="login-left">
          <div className="logo-container">
            <img src={logo1} alt="Logo 1" className="auth-logo" />
            <img src={logo2} alt="Logo 2" className="auth-logo" />
          </div>

          {step === 1 ? (
            <>
              <h2>Forgot Password</h2>
              <form onSubmit={handleRequestCode} className="forgot-form">
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send Code"}
                </button>
              </form>
              <p className="switch-auth">
                Remembered it? <Link to="/">Back to Login</Link>
              </p>
            </>
          ) : (
            <>
              <h2>Verify & Reset</h2>
              <form onSubmit={handleReset} className="forgot-form">
                <div
                  className="otp-inputs"
                  onPaste={handleOtpPaste}
                  aria-label="OTP input"
                >
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      ref={(el) => (otpRefs.current[i] = el)}
                    />
                  ))}
                </div>

                <input
                  type="password"
                  placeholder="New password"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={cpwd}
                  onChange={(e) => setCpwd(e.target.value)}
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>

              <p className="switch-auth">
                Wrong email?{" "}
                <button
                  className="linklike"
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp(Array(6).fill(""));
                    setPwd("");
                    setCpwd("");
                  }}
                >
                  Change email
                </button>
              </p>
              <p className="switch-auth">
                Back to <Link to="/">Login</Link>
              </p>
            </>
          )}
        </div>

        <div className="login-right">
          <h1>{step === 1 ? "RESET YOUR PASSWORD" : "CHECK YOUR INBOX"}</h1>
        </div>
      </div>
    </div>
  );
}
