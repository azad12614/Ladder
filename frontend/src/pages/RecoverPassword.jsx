// src/pages/RecoverPassword.jsx

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { OTP_RECOVERY_ENABLED } from "../config/features";
import "./RecoverPassword.css";

const RecoverPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const BASE_URL =
    import.meta.env.MODE === "development"
      ? "http://localhost:5000"
      : import.meta.env.VITE_API_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/api/admin/recover-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || "Something went wrong.");
        return;
      }
      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  if (!OTP_RECOVERY_ENABLED) {
    return (
      <div className="recover-password-page">
        <div className="recover-password-card">
          <h2>Recover Password</h2>
          <p>
            Email OTP recovery is turned off for now. Ask the main admin to
            reset your password.
          </p>
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="recover-password-page">
      <div className="recover-password-card">
        <h2>Recover Password</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit">Send OTP</button>
        </form>
        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
};

export default RecoverPassword;
