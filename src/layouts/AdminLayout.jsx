import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader/AdminHeader";
import AdminSidebar from "../components/AdminSidebar/AdminSidebar";

/**
 * Layout notes:
 * - margin-left is driven by CSS variable --sidebar-current-left which the sidebar updates.
 * - main centers its inner content horizontally using a max-width wrapper, so pages appear centered
 *   when the sidebar is collapsed (variable = 0).
 */
const AdminLayout = () => {
  return (
    <>
      <AdminHeader />

      <div style={{ display: "flex" }}>
        <AdminSidebar />

        <main
          style={{
            flex: 1,
            padding: "20px",
            paddingTop: "84px", // stay below header
            marginLeft: "var(--sidebar-current-left, 240px)", // <-- dynamic
            transition: "margin-left 0.28s ease",
            minHeight: "100vh",
            boxSizing: "border-box",
            background: "var(--color-bg)",
            color: "var(--color-text)",

            /* center page content horizontally; inner wrapper constrains max width */
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start", // keep vertical flow natural (not vertically centered)
          }}
        >
          {/* Inner wrapper keeps the page layout stable and centered.
              Change maxWidth if you want wider/narrower pages. */}
          <div style={{ width: "100%", maxWidth: 1200 }}>
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminLayout;
