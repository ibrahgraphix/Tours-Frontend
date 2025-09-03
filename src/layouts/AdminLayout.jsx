// src/layouts/AdminLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader/AdminHeader";
import AdminSidebar from "../components/AdminSidebar/AdminSidebar";

const AdminLayout = () => {
  return (
    <>
      <AdminHeader />

      {/* Sidebar is fixed under header, so main must account for header height and sidebar width */}
      <div style={{ display: "flex" }}>
        <AdminSidebar />
        <main
          style={{
            flex: 1,
            padding: "20px",
            paddingTop: "84px", // keep as-is to stay below header
            marginLeft: "240px", // keeps space for expanded sidebar; can be synced with CSS if you add a --sidebar-width var
            transition: "margin-left 0.28s ease",
            minHeight: "100vh",
            boxSizing: "border-box",
            background: "var(--color-bg)",
            color: "var(--color-text)",
          }}
        >
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default AdminLayout;
