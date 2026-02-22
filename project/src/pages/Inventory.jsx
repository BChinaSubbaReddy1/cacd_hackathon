import React, { useEffect, useState } from "react";
import { callApi } from "../services/api"; // use shared helper instead of axios

export default function Inventory() {
  const [assets, setAssets] = useState([]);
  const [rawResponse, setRawResponse] = useState(null); // store original payload
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // use our smart caller; it will choose PYTHON_URL automatically
    callApi("GET", "/api/inventory/")  // include trailing slash to avoid Flask redirect
      .then(res => {
        // save raw JSON for debugging regardless
        setRawResponse(res);
        // only use data if it's an array, otherwise default to empty
        if (Array.isArray(res.data)) {
          setAssets(res.data);
        } else {
          setAssets([]);
        }
        if (!res.success) {
          setError(`Server responded with ${res.status}`);
        }
      })
      .catch(err => {
        console.error("Inventory error", err);
        setError(
          "Network error – check that the Python backend is running and accessible."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Scanning System...</div>;

  // note: we no longer bail out when error occurs – we still want to
  // display any assets that may have been returned.

  // if we have an error but also assets, we'll show both below


  return (
    <div className="inventory-container">
      <h2>Live System Inventory</h2>
      {assets.length === 0 && (
        <p>No inventory data returned by the API (empty array).</p>
      )}
      {assets.map((asset, i) => (
        <div key={i} className="asset-card shadow">
          <p><b>Hostname:</b> {asset.hostname}</p>
          <p><b>OS:</b> {asset.os}</p>
          <p><b>Physical cores:</b> {asset.cpu_physical_cores ?? asset.cpu_cores ?? 'N/A'}</p>
          <p><b>Logical cores:</b> {asset.cpu_logical_cores ?? asset.cpu_cores ?? 'N/A'}</p>
          <p><b>Active Processes:</b> {asset.processes_count}</p>
          <div className="status-zone">
            {asset.flaws.length > 0 ? (
              asset.flaws.map((f, idx) => <li key={idx} style={{color: 'red'}}>⚠ {f}</li>)
            ) : (
              <li style={{color: 'green'}}>✔ System Hardened: No flaws detected</li>
            )}
          </div>
        </div>
      ))}
      {rawResponse && (
        <div className="raw-response" style={{ marginTop: '20px' }}>
          <h4>Raw API Response</h4>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', background: '#222', padding: '10px', color: '#0f0' }}>
            {JSON.stringify(rawResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}