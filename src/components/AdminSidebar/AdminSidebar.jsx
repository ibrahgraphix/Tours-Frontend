import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaPlusCircle,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaListUl,
  FaBars,
  FaSignOutAlt,
  FaThList,
} from "react-icons/fa";
import styles from "./adminsidebar.module.css";

const safeParseUser = () => {
  try {
    const stored = localStorage.getItem("user");
    if (!stored || stored === "undefined" || stored === "null") return null;
    return JSON.parse(stored);
  } catch (err) {
    console.warn("Failed to parse stored user:", err);
    return null;
  }
};

const AdminSidebar = () => {
  const [isOpen, setIsOpen] = useState(() => {
    // default open on desktop, closed on small screens
    if (typeof window !== "undefined") {
      return window.innerWidth > 880;
    }
    return true;
  });
  const [currentUser, setCurrentUser] = useState(() => safeParseUser());

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "user") {
        setCurrentUser(safeParseUser());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // keep global CSS variable in sync whenever isOpen changes
  useEffect(() => {
    const applyVar = () => {
      // On mobile we do NOT push main content; keep margin 0
      const isDesktop =
        typeof window !== "undefined" && window.innerWidth > 880;
      const left = isOpen && isDesktop ? "240px" : "0px";
      document.documentElement.style.setProperty(
        "--sidebar-current-left",
        left
      );
    };

    // apply on mount and whenever isOpen changes
    applyVar();

    // also update when window resizes (so responsive behavior remains correct)
    const onResize = () => applyVar();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen]);

  // allow header to toggle sidebar by listening for a global event
  useEffect(() => {
    const handler = () => {
      setIsOpen((prev) => !prev);
    };
    window.addEventListener("admin-sidebar-toggle", handler);
    return () => window.removeEventListener("admin-sidebar-toggle", handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const isSuperAdmin = Boolean(currentUser?.is_superadmin);

  // Toggle with logic that respects mobile vs desktop
  const toggleSidebar = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <aside
      className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}
      aria-label="Admin sidebar"
    >
      {/* Toggle button inside sidebar (desktop visible); on mobile header toggle is used */}
      <button
        className={styles.toggleButton}
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
      >
        <FaBars />
      </button>

      <nav className={styles.nav}>
        <NavLink
          to="/admin"
          end
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaTachometerAlt className={styles.icon} /> {isOpen && "Dashboard"}
        </NavLink>

        <NavLink
          to="/admin/add-tour"
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaPlusCircle className={styles.icon} /> {isOpen && "Add Tour"}
        </NavLink>

        <NavLink
          to="/admin/my-tours"
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaThList className={styles.icon} /> {isOpen && "My Tours"}
        </NavLink>

        <NavLink
          to="/admin/calendar"
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaCalendarAlt className={styles.icon} /> {isOpen && "Calendar"}
        </NavLink>

        <NavLink
          to="/admin/payments"
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaMoneyBillWave className={styles.icon} />{" "}
          {isOpen && "Payment Status"}
        </NavLink>

        <NavLink
          to="/admin/booking-list"
          className={({ isActive }) => (isActive ? styles.activeLink : "")}
        >
          <FaListUl className={styles.icon} /> {isOpen && "Booking List"}
        </NavLink>

        {isSuperAdmin && (
          <NavLink
            to="/admin/admin-users"
            className={({ isActive }) => (isActive ? styles.activeLink : "")}
          >
            <FaListUl className={styles.icon} /> {isOpen && "Admin Users"}
          </NavLink>
        )}

        <button
          className={styles.logoutButton}
          onClick={handleLogout}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--color-text)",
            fontSize: "1rem",
            padding: "0.5rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "auto",
            width: "100%",
            textDecoration: "none",
          }}
        >
          <FaSignOutAlt className={styles.icon} /> {isOpen && "Logout"}
        </button>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
