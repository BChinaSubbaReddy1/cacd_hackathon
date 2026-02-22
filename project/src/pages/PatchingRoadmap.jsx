import React, { useState, useEffect } from "react";
import "../styles/PatchingRoadmap.css";
import { fetchVulnerabilities, callApi } from "../services/api";
import { generatePatchingScript } from "../services/geminiService";
import ChatBox from "../components/ChatBox";
// inventory will replace the mock asset list

export default function PatchingRoadmap() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetchVulnerabilities();
        if (!Array.isArray(res)) {
          throw new Error("Invalid vulnerability data");
        }

        // fetch inventory from python backend; fallback to empty list
        let assets = [];
        try {
          const invRes = await callApi("GET", "/api/inventory/");
          if (invRes.success && Array.isArray(invRes.data)) {
            assets = invRes.data;
          }
        } catch (e) {
          console.warn("Inventory fetch failed", e);
        }

        const firstAsset = assets[0] || { hostname: "Unknown", ip: "0.0.0.0" };

        const roadmap = res
          .map((v) => {
            const cvss = Number(v.cvss) || 0;
            const likelihoodMultiplier =
              v.likelihood === "High" ? 1.5 : 1.0;

            return {
              cve: v,
              asset: firstAsset,
              priorityScore: cvss * likelihoodMultiplier,
            };
          })
          .sort((a, b) => b.priorityScore - a.priorityScore);

        setTasks(roadmap);
      } catch (err) {
        console.error(err);
        setError("Failed to load roadmap");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleAction = async (task) => {
    setSelectedTask(task);
    setGenerating(true);

    try {
      const txt = await generatePatchingScript({
        cve: task.cve,
        asset: task.asset,
      });
      setScript(txt);
    } catch (err) {
      console.error(err);
      setScript("[!] Failed to generate patch script.");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="loader">Building patch roadmap...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div style={{ display: 'flex', gap: '20px', padding: '20px' }}>
      <div style={{ flex: 2 }}>
        <button
          style={{ marginBottom: '10px' }}
          onClick={async () => {
            const desc = window.prompt('Enter manual description for remediation:', '');
            if (desc) {
              setGenerating(true);
              try {
                const txt = await generatePatchingScript({ manual: desc });
                setScript(txt);
                setSelectedTask({ manual: true }); // flag manual display
              } catch (e) {
                console.error(e);
                setScript('[!] Failed to generate manual script.');
              } finally {
                setGenerating(false);
              }
            }
          }}
        >
          Manual Patch
        </button>
      <div className="roadmap-grid">
        <div className="task-sidebar">
          <h2>Patch Priority Queue</h2>

          {tasks.map((t, i) => (
            <div
              key={i}
              className={`task-card ${
                t.cve.risk?.toLowerCase() || "unknown"
              }`}
              onClick={() => handleAction(t)}
            >
              <h4>{t.cve.id}</h4>
              <p>{t.asset.hostname}</p>
              <small>
                Score: {t.priorityScore.toFixed(1)}
              </small>
            </div>
          ))}
        </div>

        <div className="terminal-workspace">
          {selectedTask ? (
            <>
              {selectedTask.manual ? (
                <h3>Remediation Terminal: Manual Issue</h3>
              ) : (
                <h3>Remediation Terminal: {selectedTask.cve.id}</h3>
              )}

              {generating ? (
                <div className="loader">
                  Generating Patch Script...
                </div>
              ) : (
                <pre className="script-output">
                  {script}
                </pre>
              )}

              {!selectedTask.manual && (
                <button
                  className="deploy-btn"
                  onClick={() =>
                    alert(
                      "Patch deployed to " +
                        selectedTask.asset.ip
                    )
                  }
                >
                  Execute Automated Patch
                </button>
              )}
            </>
          ) : (
            <div className="placeholder">
              Select a high-risk task to generate remediation.
            </div>
          )}
        </div>
      </div>
      </div>
      <div style={{ flex: 1, position: 'sticky', top: '20px', height: 'fit-content' }}>
        <ChatBox title="Patch Chat" />
      </div>
    </div>
  );
}