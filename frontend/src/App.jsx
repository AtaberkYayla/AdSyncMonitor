import { useEffect, useState } from "react";
import { getHealth } from "./api/health";
import "./App.css";

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getHealth()
      .then((data) => {
        setHealth(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
        setHealth(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>StajAdSyncMonitor</h1>
      <h2>Backend Health Check</h2>

      {isLoading && <p>Loading...</p>}

      {error && (
        <div style={{ color: "red" }}>
          <p>
            <strong>Error:</strong> {error}
          </p>
          <p>Is the backend running? Check the console for CORS errors.</p>
        </div>
      )}

      {health && (
        <div
          style={{
            background: "#e8f5e9",
            padding: "1rem",
            borderRadius: "8px",
          }}
        >
          <p>
            <strong>✅ Backend is up</strong>
          </p>
          <p>
            Status: <code>{health.status}</code>
          </p>
          <p>
            Service: <code>{health.service}</code>
          </p>
          <p>
            Timestamp: <code>{health.timestamp}</code>
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
