import React from "react";
import "../styles/MenuBar.css";

const MenuBar = ({ activeComponent, loadComponent }) => {
  const menuItems = [
    { key: "home", label: "Home" },
    { key: "cveDashboard", label: "CVE Dashboard" },
    { key: "attackPaths", label: "Attack Paths" },
    { key: "patchScripts", label: "Patch Scripts" },
    { key: "inventory", label: "Inventory" },
  ];

  return (
    <div className="sidebar">
      {menuItems.map((item) => (
        <button
          key={item.key}
          className={`menuButton ${activeComponent === item.key ? "active" : ""}`}
          onClick={() => loadComponent(item.key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export default MenuBar;