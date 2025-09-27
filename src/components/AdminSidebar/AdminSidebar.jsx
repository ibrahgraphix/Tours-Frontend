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
  const [isOpen, setIsOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState(() => safeParseUser());

  // keep CSS variable in sync so the layout can read it
  useEffect(() => {
    // set initial variable on mount
    document.documentElement.style.setProperty(
      "--sidebar-current-left",
      isOpen ? "240px" : "0px"
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "user") {
        setCurrentUser(safeParseUser());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const isSuperAdmin = Boolean(currentUser?.is_superadmin);

  const toggleSidebar = () => {
    const newOpen = !isOpen;
    setIsOpen(newOpen);

    // Update the global CSS variable so AdminLayout can react without prop drilling
    // When collapsed we set margin target to 0 so main becomes full width and can center content.
    document.documentElement.style.setProperty(
      "--sidebar-current-left",
      newOpen ? "240px" : "0px"
    );
  };

  return (
    <aside
      className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}
      aria-label="Admin sidebar"
    >
      {/* Toggle button */}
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
