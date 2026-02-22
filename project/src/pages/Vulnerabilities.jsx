import React, { useEffect, useState } from "react";
import { callApi } from "../services/api";
import { generatePatchingScript } from "../services/geminiService";
import ChatBox from "../components/ChatBox";

const Vulnerabilities = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scriptMap, setScriptMap] = useState({});
  const [loadingScripts, setLoadingScripts] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await callApi("GET", "/api/vulnerabilities");
        if (!res.success) throw new Error(`status ${res.status}`);
        setData(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setError("Failed to load vulnerabilities");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const generateScript = async (cve) => {
    setLoadingScripts((s) => ({ ...s, [cve.id]: true }));
    try {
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

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>Vulnerabilities</h2>
      <button
        style={{ marginBottom: '10px' }}
        onClick={async () => {
          const desc = window.prompt('Describe the issue for manual remediation:', '');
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
        Manual Patch
      </button>
      {scriptMap.manual && (
        <div style={{ background: '#222', padding: '8px', marginBottom: '15px' }}>
          <h4>Manual Script</h4>
          <pre>{scriptMap.manual}</pre>
        </div>
      )}
      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>CVSS</th>
            <th>Risk</th>
            <th>Likelihood</th>
            <th>Attack Path</th>
            <th>Remediation</th>
          </tr>
        </thead>
        <tbody>
          {data.map((v, index) => (
            <React.Fragment key={index}>
              <tr>
                <td>{v.id}</td>
                <td>{v.cvss}</td>
                <td>{v.risk}</td>
                <td>{v.likelihood}</td>
                <td>{v.attackPath}</td>
                <td>
                  <button
                    disabled={loadingScripts[v.id]}
                    onClick={() => generateScript(v)}
                  >
                    {loadingScripts[v.id] ? '...' : 'Generate'}
                  </button>
                </td>
              </tr>
              {scriptMap[v.id] && (
                <tr>
                  <td colSpan="6" style={{ background: '#222', padding: '8px' }}>
                    <pre style={{ whiteSpace: 'pre-wrap' }}>{scriptMap[v.id]}</pre>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <ChatBox title="Vulnerability Chat" />
    </div>
  );
};

export default Vulnerabilities;