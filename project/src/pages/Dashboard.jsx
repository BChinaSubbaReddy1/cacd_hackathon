import React, { Component, Suspense, lazy } from "react";
import "../styles/Dashboard.css";
import { setSession } from "../services/api";
import MenuBar from "./MenuBar";
import ErrorBoundary from "../components/ErrorBoundary";


const Home = lazy(() => import("./Home"));
const CVEDashboard = lazy(() => import("./CVEDashboard"));
const Inventory = lazy(() => import("./Inventory"));
const Vulnerabilities = lazy(() => import("./Vulnerabilities"));
const PatchingRoadmap = lazy(() => import("./PatchingRoadmap"));

class Dashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeComponent: "home",
    };
  }

  logout = () => {
    setSession("csrid", "", -1);
    if (this.props.onLogout) this.props.onLogout();
  };

  loadComponent = (key) => {
    this.setState({ activeComponent: key });
  };

  renderActiveComponent = () => {
    const { activeComponent } = this.state;

    const components = {
      home: <Home navigate={this.loadComponent} />,
      cveDashboard: <CVEDashboard navigate={this.loadComponent} />,
      attackPaths: <Vulnerabilities navigate={this.loadComponent} />,
      patchScripts: <PatchingRoadmap navigate={this.loadComponent} />,
      inventory: <Inventory navigate={this.loadComponent} />,
    };

    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ padding: "20px" }}>Loading...</div>}>
          {components[activeComponent] || <Home navigate={this.loadComponent} />}
        </Suspense>
      </ErrorBoundary>
    );
  };

  render() {
    const { user } = this.props;

    // ✅ FIX ADDED HERE (prevents white screen crash)
    if (!user) {
      return null;
    }

    return (
      <div
        className="dashboard"
        style={{
          minHeight: "100vh",
          backgroundColor: "#1e1e2f",
          color: "#fff",
        }}
      >
        <div
          className="header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 20px",
            backgroundColor: "#282c34",
          }}
        >
          <div
            className="logoText"
            style={{ fontWeight: "bold", fontSize: "18px" }}
          >
            Intelligent Exploit & Patch Management{" "}
            <span style={{ fontWeight: "normal" }}>Platform</span>
          </div>

          <div className="userInfo">
            <label
              className="fullname"
              style={{ marginRight: "15px" }}
            >
              {user.fullname || user.username || "Admin"}
            </label>

            <button
              className="logout"
              onClick={this.logout}
              style={{ padding: "5px 10px", cursor: "pointer" }}
            >
              Logout
            </button>
          </div>
        </div>

        <div
          className="dashboardBody"
          style={{ display: "flex", flex: 1 }}
        >
          <MenuBar
            activeComponent={this.state.activeComponent}
            loadComponent={this.loadComponent}
          />

          <div className="outlet" style={{ flex: 1 }}>
            {this.renderActiveComponent()}
          </div>
        </div>
      </div>
    );
  }
}

export default Dashboard;