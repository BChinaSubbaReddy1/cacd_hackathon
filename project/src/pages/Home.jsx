import React from "react";
import "../styles/Home.css";

const Home = ({ navigate }) => {
  const go = (key) => {
    if (navigate) navigate(key);
  };

  return (
    <div className="homeContainer">
      {/* Welcome Section */}
      <div className="homeHeader">
        <h2>Welcome to the Intelligent Exploit & Patch Management Platform</h2>
        <p>
          Track vulnerabilities, predict exploit likelihood, map attack paths,
          and automate patching across your systems.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="homeFeatures">
        <div className="featureCard" onClick={() => go('cveDashboard')}>
          <h3>AI-Based Exploit Prediction</h3>
          <p>Identify which vulnerabilities are likely to be exploited next.</p>
        </div>
        <div className="featureCard" onClick={() => go('attackPaths')}>
          <h3>Attack Path Mapping</h3>
          <p>Visualize potential attack paths across your network.</p>
        </div>
        <div className="featureCard" onClick={() => go('patchScripts')}>
          <h3>Automated Patch Scripts</h3>
          <p>Generate scripts to remediate high-risk vulnerabilities automatically.</p>
        </div>
        <div className="featureCard" onClick={() => go('inventory')}>
          <h3>System Inventory</h3>
          <p>Monitor software and OS inventory to ensure full coverage.</p>
        </div>
      </div>

      {/* Quick Links Section */}
      <div className="quickLinks">
        <button onClick={() => go('cveDashboard')}>CVE Dashboard</button>
        <button onClick={() => go('attackPaths')}>Attack Paths</button>
        <button onClick={() => go('patchScripts')}>Patch Scripts</button>
      </div>
    </div>
  );
};

export default Home;
