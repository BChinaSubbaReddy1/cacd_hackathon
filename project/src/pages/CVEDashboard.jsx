import React, { useEffect, useState } from "react";

import { callApi } from "../services/api";
import { generatePatchingScript } from "../services/geminiService";
import ChatBox from "../components/ChatBox";

const CVEDashboard = () => {
  const [cveData, setCveData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scriptMap, setScriptMap] = useState({}); // cve.id -> script text
  const [loadingScripts, setLoadingScripts] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await callApi("GET", "/api/vulnerabilities");
        if (!res.success) throw new Error(`Server status ${res.status}`);
        if (Array.isArray(res.data)) {
          setCveData(res.data);
        } else {
          throw new Error("Invalid data format received");
        }
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
        setError("Failed to retrieve vulnerability data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const generateScript = async (cve) => {
    setLoadingScripts((s) => ({ ...s, [cve.id]: true }));
    try {
      // ask user for any relevant URLs to include in the script
      let asset = null;
      const raw = window.prompt(
        "Enter any related URLs (comma separated) to inspect/patch:",
        ""
      );
      if (raw) {
        const urls = raw
          .split(",")
          .map((u) => u.trim())
          .filter((u) => u);
        if (urls.length) {
          asset = { urls };
        }
      }
      const txt = await generatePatchingScript({ cve, asset });
      setScriptMap((m) => ({ ...m, [cve.id]: txt }));
    } catch (err) {
      console.error(err);
      setScriptMap((m) => ({ ...m, [cve.id]: "Failed to generate script." }));
    } finally {
      setLoadingScripts((s) => ({ ...s, [cve.id]: false }));
    }
  };

  if (loading) return <div className="loading-state">Analyzing Vulnerabilities via AI...</div>;
  if (error) return <div className="error-msg" style={{color: 'red', padding: '20px'}}>{error}</div>;

  return (
    <div className="cveDashboardContainer" style={{ padding: '20px', color: 'white' }}>
      <h2 style={{ marginBottom: '20px' }}>Exploit Prediction Dashboard</h2>
      <button
        style={{ marginBottom: '10px' }}
        onClick={async () => {
          const desc = window.prompt(
            'Describe the issue you want to manually remediate:',
            ''
          );
          if (desc) {
            try {
              setLoadingScripts((s) => ({ ...s, manual: true }));
              const txt = await generatePatchingScript({ manual: desc });
              setScriptMap((m) => ({ ...m, manual: txt }));
            } catch (err) {
              console.error(err);
              setScriptMap((m) => ({ ...m, manual: 'Failed to generate script.' }));
            } finally {
              setLoadingScripts((s) => ({ ...s, manual: false }));
            }
          }
        }}
      >
        Manual Remediation
      </button>
      {scriptMap.manual && (
        <div style={{ marginBottom: '20px', background: '#202030', padding: '10px' }}>
          <h4>Manual Script</h4>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{scriptMap.manual}</pre>
        </div>
      )}
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#282c34' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #444' }}>
            <th style={{ padding: '10px' }}>CVE ID</th>
            <th style={{ padding: '10px' }}>Risk Level</th>
            <th style={{ padding: '10px' }}>Exploit Likelihood</th>
            <th style={{ padding: '10px' }}>CVSS v3</th>
            <th style={{ padding: '10px' }}>Remediation</th>
          </tr>
        </thead>
        <tbody>
          {cveData.length > 0 ? (
            cveData.map((cve) => (
              <React.Fragment key={cve.id}>
                <tr style={{ borderBottom: '1px solid #333' }}>
                  <td style={{ padding: '10px' }}>{cve.id}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ 
                      color: cve.risk === 'Critical' || cve.risk === 'High' ? '#ff4d4d' : '#ffcc00',
                      fontWeight: 'bold' 
                    }}>
                      {cve.risk}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>{cve.likelihood}</td>
                  <td style={{ padding: '10px' }}>{cve.cvss}</td>
                  <td style={{ padding: '10px' }}>
                    <button
                      disabled={loadingScripts[cve.id]}
                      onClick={() => generateScript(cve)}
                    >
                      {loadingScripts[cve.id] ? '...' : 'Generate'}
                    </button>
                  </td>
                </tr>
                {scriptMap[cve.id] && (
                  <tr>
                    <td colSpan="5" style={{ background: '#202030', padding: '10px' }}>
                      <pre style={{ whiteSpace: 'pre-wrap' }}>{scriptMap[cve.id]}</pre>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          ) : (
            <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center' }}>No vulnerabilities detected.</td></tr>
          )}
        </tbody>
      </table>
      <ChatBox title="Dashboard Chat" />
    </div>
  );
};

export default CVEDashboard;