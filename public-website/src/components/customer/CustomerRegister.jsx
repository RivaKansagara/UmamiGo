import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const CustomerRegister = () => {
  const { isCustomer, registerCustomer } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isCustomer) {
    return <Navigate to="/account/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);

    try {
      await registerCustomer({ name, email, password });
      navigate("/account/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="customer-card">
      <h1>Create Customer Account</h1>
      <p className="customer-card__sub">
        Register to manage your profile and upload packaging files securely.
      </p>

      {error && (
        <div className="customer-alert customer-alert--error" role="alert">
          {error}
        </div>
      )}

      <form className="customer-form" onSubmit={handleSubmit}>
        <div className="customer-field">
          <label htmlFor="register-name">Full Name</label>
          <input
            id="register-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="customer-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="customer-field">
          <label htmlFor="register-password">Password (minimum 8 characters)</label>
          <input
            id="register-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </div>

        <button type="submit" className="customer-btn" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="customer-switch">
        Already have an account? <Link to="/account/login">Sign in</Link>
      </p>
    </div>
  );
};

export default CustomerRegister;
