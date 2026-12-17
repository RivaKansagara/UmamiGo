import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const CustomerLogin = () => {
  const { isCustomer, loginCustomer } = useAuth();
  const navigate = useNavigate();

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
    setSubmitting(true);

    try {
      await loginCustomer({ email, password });
      navigate("/account/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="customer-card">
      <h1>Customer Sign In</h1>
      <p className="customer-card__sub">
        Access your UmamiGo account, saved profile, and uploaded pack files.
      </p>

      {error && (
        <div className="customer-alert customer-alert--error" role="alert">
          {error}
        </div>
      )}

      <form className="customer-form" onSubmit={handleSubmit}>
        <div className="customer-field">
          <label htmlFor="customer-email">Email</label>
          <input
            id="customer-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="customer-field">
          <label htmlFor="customer-password">Password</label>
          <input
            id="customer-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>

        <button type="submit" className="customer-btn" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="customer-switch">
        New to UmamiGo? <Link to="/account/register">Create a customer account</Link>
      </p>
    </div>
  );
};

export default CustomerLogin;
