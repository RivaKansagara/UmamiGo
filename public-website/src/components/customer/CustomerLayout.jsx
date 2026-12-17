import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./CustomerPanel.css";

const CustomerLayout = () => {
  const { isCustomer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/account/login");
  };

  return (
    <div className="customer-shell">
      <header className="customer-topbar">
        <Link to="/" className="customer-topbar__brand">
          <span>UmamiGo</span>
          <span className="customer-topbar__badge">Customer Portal</span>
        </Link>

        <nav className="customer-topbar__nav" aria-label="Customer portal navigation">
          <Link to="/">Public Website</Link>
          {isCustomer ? (
            <>
              <Link to="/account/dashboard">Dashboard</Link>
              <button
                type="button"
                className="customer-topbar__logout"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/account/login">Sign In</Link>
              <Link to="/account/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main className="customer-main">
        <Outlet />
      </main>
    </div>
  );
};

export default CustomerLayout;
