import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Analytics = () => {
  const { shortCode } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useContext(AuthContext);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await axios.get(`/api/analytics/${shortCode}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAnalytics(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [shortCode, token]);

  if (loading) return <div className="analytics-page"><p>Loading...</p></div>;
  if (error) return <div className="analytics-page"><p className="error">{error}</p></div>;

  const clicksByDateData = {
    labels: analytics.clicksByDate.map((d) => d.date),
    datasets: [
      {
        label: "Clicks",
        data: analytics.clicksByDate.map((d) => d.count),
        borderColor: "#8b9dc3",
        backgroundColor: "rgba(139, 157, 195, 0.1)",
        tension: 0.4
      }
    ]
  };

  return (
    <div className="analytics-page">
      <header>
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>
        <h1>Analytics for /{shortCode}</h1>
      </header>

      <div className="analytics-summary">
        <div className="stat-card">
          <h3>Total Clicks</h3>
          <p className="stat-value">{analytics.totalClicks}</p>
        </div>
        <div className="stat-card">
          <h3>Original URL</h3>
          <p className="stat-value url-cell">{analytics.originalUrl}</p>
        </div>
        <div className="stat-card">
          <h3>Created</h3>
          <p className="stat-value">{new Date(analytics.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <h3>Clicks Over Time</h3>
          <Line data={clicksByDateData} />
        </div>

        <div className="chart-card">
          <h3>Devices</h3>
          <ul className="device-list">
            {analytics.devices.map((d, idx) => (
              <li key={idx}>
                {d.device}: <span className="device-count">{d.count}</span> clicks
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
