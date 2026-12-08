// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { OTP_RECOVERY_ENABLED } from "../config/features";
import Button from "../components/Button";
import "./Login.css";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(form);
      if (res.success) {
        navigate("/dashboard");
      } else {
        setError(res.msg || "Login failed.");
      }
    } catch (err) {
      setError(err.response?.data?.msg || "Login error");
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>🔐Admin Login</h2>
        {error && <p className="error">{error}</p>}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <Button type="submit">Login</Button>
        <p className="hint">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
        <p className="hint">
          {OTP_RECOVERY_ENABLED ? (
            <>
              Forgot password? <Link to="/recover">Recover</Link>
            </>
          ) : (
            "Forgot your password? Ask the main admin to reset it."
          )}
        </p>
      </form>
    </div>
  );
};

export default Login;
