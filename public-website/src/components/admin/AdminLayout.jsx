import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AdminPanel.css";

const AdminLayout = () => {
  const { isVerifiedAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header__brand">
          <span>UmamiGo Admin</span>
          <span className="admin-header__pill">JWT + 2FA</span>
        </div>

        <nav className="admin-header__nav" aria-label="Admin navigation">
          <Link to="/">Public Site</Link>
          {isVerifiedAdmin ? (
            <>
              <Link to="/admin/dashboard">Dashboard</Link>
              <span style={{ fontSize: "13px", color: "#b6c7be" }}>
                {user?.email}
              </span>
              <button
                type="button"
                className="admin-header__logout"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/admin/login">Admin Login</Link>
          )}
        </nav>
      </header>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
