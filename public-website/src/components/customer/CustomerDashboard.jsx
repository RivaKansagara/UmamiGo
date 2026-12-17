import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/apiClient";

const CustomerDashboard = () => {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [nameInput, setNameInput] = useState("");
  const [purpose, setPurpose] = useState("pack-analysis");
  const [selectedFile, setSelectedFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchWorkspace = useCallback(async () => {
    return apiRequest("/customer/profile", { token });
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token || user?.role !== "customer") return undefined;

    fetchWorkspace()
      .then((data) => {
        if (!active) return;
        setProfile(data.profile);
        setNameInput(data.profile?.name || "");
        setUploads(data.uploads || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load customer dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user, fetchWorkspace]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");
    try {
      const res = await apiRequest("/customer/profile", {
        method: "PATCH",
        token,
        body: { name: nameInput },
      });
      setProfile(res.profile);
      setStatusMessage("Profile updated.");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a PNG, JPG, WEBP, or PDF file.");
      return;
    }

    setError("");
    setStatusMessage("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("purpose", purpose);

      const res = await apiRequest("/uploads", {
        method: "POST",
        token,
        body: formData,
      });

      setUploads((prev) => [res.upload, ...prev]);
      setSelectedFile(null);
      e.target.reset();
      setStatusMessage("File uploaded and validated.");
    } catch (err) {
      setError(err.message || "File upload rejected.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUpload = async (id) => {
    setError("");
    setStatusMessage("");
    try {
      await apiRequest(`/uploads/${id}`, {
        method: "DELETE",
        token,
      });
      setUploads((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Failed to remove upload.");
    }
  };

  if (loading) {
    return (
      <div className="customer-dashboard">
        <div className="customer-panel">Loading your workspace...</div>
      </div>
    );
  }

  return (
    <div className="customer-dashboard">
      <div className="customer-dashboard__header">
        <div>
          <h1>Welcome, {profile?.name || user?.name}</h1>
          <p>Signed in as {profile?.email || user?.email} (Customer)</p>
        </div>
      </div>

      {error && (
        <div className="customer-alert customer-alert--error" role="alert">
          {error}
        </div>
      )}
      {statusMessage && (
        <div className="customer-alert customer-alert--success" role="status">
          {statusMessage}
        </div>
      )}

      <div className="customer-grid">
        <section className="customer-panel">
          <h2>Account Profile</h2>
          <form className="customer-form" onSubmit={handleProfileUpdate}>
            <div className="customer-field">
              <label htmlFor="profile-name">Display Name</label>
              <input
                id="profile-name"
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>

            <div className="customer-field">
              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={profile?.email || ""}
              />
            </div>

            <button type="submit" className="customer-btn">
              Save Profile
            </button>
          </form>
        </section>

        <section className="customer-panel">
          <h2>Upload Packaging or Spec File</h2>
          <form className="customer-form" onSubmit={handleFileUpload}>
            <div className="customer-field">
              <label htmlFor="upload-purpose">Purpose</label>
              <select
                id="upload-purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option value="pack-analysis">Pack Analysis</option>
                <option value="private-label">Private Label Artwork</option>
                <option value="general">General Document</option>
              </select>
            </div>

            <div className="customer-field">
              <label htmlFor="upload-file">File (PNG, JPG, WEBP, PDF • Max 5 MB)</label>
              <input
                id="upload-file"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </div>

            <button type="submit" className="customer-btn" disabled={uploading}>
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </form>

          <ul className="customer-uploads-list">
            {uploads.length === 0 ? (
              <li className="customer-upload-item">
                <span>No files uploaded yet.</span>
              </li>
            ) : (
              uploads.map((item) => (
                <li key={item.id} className="customer-upload-item">
                  <div>
                    <strong>{item.originalName}</strong>
                    <span>
                      {item.purpose} &bull; {(item.sizeBytes / 1024).toFixed(1)} KB &bull;{" "}
                      {item.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="customer-upload-delete"
                    onClick={() => handleDeleteUpload(item.id)}
                  >
                    Remove
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default CustomerDashboard;
