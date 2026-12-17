import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { loading, isAuthenticated, user, pendingAdminAuth, isVerifiedAdmin } =
    useAuth();

  if (loading) {
    return (
      <div className="admin-auth-card">
        <p>Verifying admin credentials...</p>
      </div>
    );
  }

  // Customers must never access Admin routes
  if (isAuthenticated && user?.role !== "admin") {
    return (
      <div className="admin-auth-card">
        <h1>Access Restricted</h1>
        <p>
          Customer accounts are not permitted to access the UmamiGo Admin Panel.
        </p>
      </div>
    );
  }

  // Admin authenticated with password only -> must finish 2FA
  if (pendingAdminAuth?.tempToken && !isVerifiedAdmin) {
    return <Navigate to="/admin/2fa" replace />;
  }

  // Guests or unverified admins -> must sign in
  if (!isVerifiedAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminRoute;
