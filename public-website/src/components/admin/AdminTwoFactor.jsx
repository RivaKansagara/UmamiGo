import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminTwoFactor = () => {
  const {
    isVerifiedAdmin,
    pendingAdminAuth,
    setupAdmin2FA,
    verifyAdmin2FA,
  } = useAuth();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [setupData, setSetupData] = useState(null);
  const [error, setError] = useState("");
  const [loadingSetup, setLoadingSetup] = useState(false);
  const [verifying, setVerifying] = useState(false);

  if (isVerifiedAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (!pendingAdminAuth?.tempToken) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleInitSetup = async () => {
    setError("");
    setLoadingSetup(true);
    try {
      const res = await setupAdmin2FA();
      setSetupData(res);
    } catch (err) {
      setError(err.message || "Unable to initialize 2FA setup.");
    } finally {
      setLoadingSetup(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setVerifying(true);

    try {
      await verifyAdmin2FA(code);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid 2FA verification code.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="admin-auth-card">
      <h1>Two-Factor Verification</h1>
      <p>
        Verify your identity for <strong>{pendingAdminAuth.user?.email}</strong>{" "}
        using a 6-digit TOTP authenticator code.
      </p>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      )}

      {pendingAdminAuth.twoFactorSetupRequired && !setupData && (
        <div className="admin-alert admin-alert--info">
          <p style={{ marginBottom: "10px" }}>
            Two-factor authentication is not yet enabled on this Admin account.
          </p>
          <button
            type="button"
            className="admin-btn admin-btn--secondary"
            onClick={handleInitSetup}
            disabled={loadingSetup}
          >
            {loadingSetup ? "Generating Secret..." : "Initialize 2FA Secret"}
          </button>
        </div>
      )}

      {setupData && (
        <div className="admin-secret-box">
          <strong>Add this secret to your authenticator app:</strong>
          <code>{setupData.secret}</code>
          <p style={{ marginTop: "8px", marginBottom: 0, fontSize: "12px" }}>
            OTPAuth URI: {setupData.otpauthUrl}
          </p>
        </div>
      )}

      <form className="admin-form" onSubmit={handleVerify}>
        <div className="admin-field">
          <label htmlFor="admin-totp">6-Digit Authenticator Code</label>
          <input
            id="admin-totp"
            type="text"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="000000"
          />
        </div>

        <button type="submit" className="admin-btn" disabled={verifying}>
          {verifying ? "Verifying Code..." : "Verify & Enter Admin Panel"}
        </button>
      </form>
    </div>
  );
};

export default AdminTwoFactor;
