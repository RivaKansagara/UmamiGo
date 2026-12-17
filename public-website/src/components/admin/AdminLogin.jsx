import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminLogin = () => {
  const { isVerifiedAdmin, isCustomer, loginAdminStepOne } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isVerifiedAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (isCustomer) {
    return (
      <div className="admin-auth-card">
        <h1>Admin Access Required</h1>
        <p>
          You are currently signed in with a Customer account. Customers cannot
          access the Web Admin Panel.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await loginAdminStepOne({ email, password });
      navigate("/admin/2fa", { replace: true });
    } catch (err) {
      setError(err.message || "Admin authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-card">
      <h1>Admin Sign In</h1>
      <p>
        Sign in with your authorized Admin credentials. Two-factor verification
        is required on every Admin login.
      </p>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      )}

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-field">
          <label htmlFor="admin-email">Admin Email</label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@umamigo.example"
          />
        </div>

        <div className="admin-field">
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
          />
        </div>

        <button type="submit" className="admin-btn" disabled={submitting}>
          {submitting ? "Verifying..." : "Continue to 2FA"}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
