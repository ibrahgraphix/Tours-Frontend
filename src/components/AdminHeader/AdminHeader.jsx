import React from "react";
import styles from "./adminheader.module.css";
import { FaUserCircle, FaBars } from "react-icons/fa";

/**
 * AdminHeader now includes a small hamburger button (visible on mobile)
 * that emits a global custom event 'admin-sidebar-toggle'. The sidebar listens
 * for that event and toggles itself. This avoids prop drilling or changing
 * the layout API.
 */
const AdminHeader = () => {
  const emitToggle = () => {
    try {
      // use CustomEvent so sidebar can listen
      const ev = new CustomEvent("admin-sidebar-toggle", { detail: {} });
      window.dispatchEvent(ev);
    } catch (e) {
      // fallback
      const ev = document.createEvent("Event");
      ev.initEvent("admin-sidebar-toggle", true, true);
      window.dispatchEvent(ev);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.brand}>ToursConnect</div>
      </div>

      <div className={styles.right}>
        {/* Mobile-only toggle (right side). Visible on small screens. */}
        <button
          className={styles.mobileToggle}
          aria-label="Open sidebar"
          onClick={emitToggle}
        >
          <FaBars />
        </button>

        <div className={styles.profile}>
          <img
            src="data:image/png;base64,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"
            alt="Admin"
            className={styles.avatar}
          />
          <div className={styles.profileInfo}>
            <div className={styles.name}>Admin</div>
            <div className={styles.role}>Administrator</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
