import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/apiClient";

const AdminDashboard = () => {
  const { token } = useAuth();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchAdminData = useCallback(async () => {
    const [overviewRes, usersRes, uploadsRes] = await Promise.all([
      apiRequest("/admin/overview", { token }),
      apiRequest("/admin/users", { token }),
      apiRequest("/admin/uploads", { token }),
    ]);
    return { overviewRes, usersRes, uploadsRes };
  }, [token]);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const { overviewRes, usersRes, uploadsRes } = await fetchAdminData();
      setOverview(overviewRes.overview);
      setUsers(usersRes.users || []);
      setUploads(uploadsRes.uploads || []);
    } catch (err) {
      setError(err.message || "Failed to load admin console data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchAdminData()
      .then(({ overviewRes, usersRes, uploadsRes }) => {
        if (!active) return;
        setOverview(overviewRes.overview);
        setUsers(usersRes.users || []);
        setUploads(uploadsRes.uploads || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load admin console data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const toggleUploadStatus = async (upload) => {
    const nextStatus = upload.status === "reviewed" ? "stored" : "reviewed";
    try {
      const res = await apiRequest(`/admin/uploads/${upload.id}/status`, {
        method: "PATCH",
        token,
        body: { status: nextStatus },
      });
      setUploads((prev) =>
        prev.map((item) =>
          item.id === upload.id ? { ...item, status: res.upload.status } : item
        )
      );
    } catch (err) {
      setError(err.message || "Failed to update upload status.");
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-panel">Loading Admin Console...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__top">
        <div>
          <h1>Admin Operations Console</h1>
          <p>JWT + 2FA verified session</p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn--secondary"
          onClick={loadAdminData}
        >
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="admin-stats">
        <div className="admin-stat-card">
          <span>Total Accounts</span>
          <strong>{overview?.totalUsers ?? 0}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Customers</span>
          <strong>{overview?.customerCount ?? 0}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Admins</span>
          <strong>{overview?.adminCount ?? 0}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Uploaded Files</span>
          <strong>{overview?.uploadCount ?? 0}</strong>
        </div>
      </div>

      <section className="admin-panel">
        <h2>Registered Accounts</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>2FA Enabled</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.twoFactorEnabled ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="admin-panel">
        <h2>Uploaded Files</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Owner</th>
              <th>Purpose</th>
              <th>Size</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {uploads.length === 0 ? (
              <tr>
                <td colSpan={6}>No uploads recorded yet.</td>
              </tr>
            ) : (
              uploads.map((item) => (
                <tr key={item.id}>
                  <td>{item.originalName}</td>
                  <td>{item.owner?.email || "Unknown"}</td>
                  <td>{item.purpose}</td>
                  <td>{(item.sizeBytes / 1024).toFixed(1)} KB</td>
                  <td>{item.status}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-status-btn"
                      onClick={() => toggleUploadStatus(item)}
                    >
                      Mark {item.status === "reviewed" ? "Stored" : "Reviewed"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDashboard;
