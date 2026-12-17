import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const CustomerRoute = ({ children }) => {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) {
    return (
      <div className="customer-card">
        <p>Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/account/login" replace />;
  }

  if (user?.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (user?.role !== "customer") {
    return <Navigate to="/account/login" replace />;
  }

  return children;
};

export default CustomerRoute;
