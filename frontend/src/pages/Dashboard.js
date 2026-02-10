import React, { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import UrlForm from "../components/UrlForm";

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchUrls = async () => {
    try {
      const { data } = await axios.get("/api/urls", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUrls(data);
    } catch (error) {
      console.error("Failed to fetch URLs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this URL?")) return;

    try {
      await axios.delete(`/api/url/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUrls();
    } catch (error) {
      alert("Failed to delete URL");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>VoidLink Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}!</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <section className="create-section">
        <h2>Create New Short URL</h2>
        <UrlForm onUrlCreated={fetchUrls} />
      </section>

      <section className="urls-section">
        <h2>Your URLs</h2>
        {loading ? (
          <p>Loading...</p>
        ) : urls.length === 0 ? (
          <p>No URLs yet. Create one above!</p>
        ) : (
          <table className="urls-table">
            <thead>
              <tr>
                <th>Short Code</th>
                <th>Original URL</th>
                <th>Clicks</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {urls.map((url) => (
                <tr key={url._id}>
                  <td>
                    <a href={`/${url.shortCode}`} target="_blank" rel="noreferrer">
                      {url.shortCode}
                    </a>
                  </td>
                  <td className="url-cell">{url.originalUrl}</td>
                  <td>{url.clicks}</td>
                  <td>{new Date(url.createdAt).toLocaleDateString()}</td>
                  <td className="actions-cell">
                    <Link to={`/analytics/${url.shortCode}`} className="analytics-link">
                      Analytics
                    </Link>
                    <button onClick={() => handleDelete(url._id)} className="delete-btn">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
