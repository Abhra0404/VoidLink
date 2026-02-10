import React, { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const UrlForm = ({ onUrlCreated }) => {
  const [url, setUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [password, setPassword] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { token } = useContext(AuthContext);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setShortUrl("");
    setLoading(true);

    try {
      const response = await axios.post(
        "/api/shorten",
        {
          url,
          customAlias: customAlias || undefined,
          expiryDate: expiryDate || undefined,
          password: password || undefined
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setShortUrl(response.data.shortUrl);
      setUrl("");
      setCustomAlias("");
      setExpiryDate("");
      setPassword("");
      if (onUrlCreated) onUrlCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="url-form">
      <label htmlFor="url-input">Paste your long URL</label>
      <input
        id="url-input"
        type="url"
        placeholder="https://example.com"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        required
      />

      <label htmlFor="alias-input">Custom Alias (optional)</label>
      <input
        id="alias-input"
        type="text"
        placeholder="my-custom-link"
        value={customAlias}
        onChange={(event) => setCustomAlias(event.target.value)}
      />

      <label htmlFor="expiry-input">Expiry Date (optional)</label>
      <input
        id="expiry-input"
        type="datetime-local"
        value={expiryDate}
        onChange={(event) => setExpiryDate(event.target.value)}
      />

      <label htmlFor="password-input">Password Protection (optional)</label>
      <input
        id="password-input"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Shortening..." : "Shorten"}
      </button>

      {shortUrl && (
        <div className="result">
          <span>Your short link:</span>
          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </form>
  );
};

export default UrlForm;
