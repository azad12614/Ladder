// src/pages/UpdatePassword.jsx

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { OTP_RECOVERY_ENABLED } from "../config/features";
import "./UpdatePassword.css";

const UpdatePassword = () => {
  const [form, setForm] = useState({ email: "", otp: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const BASE_URL =
    import.meta.env.MODE === "development"
      ? "http://localhost:5000"
      : import.meta.env.VITE_API_BASE_URL;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/api/admin/update-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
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
      <div className="update-password-page">
        <div className="update-password-card">
          <h2>Update Password</h2>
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
    <div className="update-password-page">
      <div className="update-password-card">
        <h2>Update Password</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Your email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="otp"
            placeholder="OTP"
            value={form.otp}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="newPassword"
            placeholder="New Password"
            value={form.newPassword}
            onChange={handleChange}
            required
          />
          <button type="submit">Update Password</button>
        </form>
        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
};

export default UpdatePassword;
