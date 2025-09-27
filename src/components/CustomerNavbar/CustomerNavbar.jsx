import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import styles from "./customernavbar.module.css";

const CustomerNavbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // close mobile menu on navigation (simple approach)
    const closeOnRouteChange = () => setMenuOpen(false);
    window.addEventListener("popstate", closeOnRouteChange);
    return () => window.removeEventListener("popstate", closeOnRouteChange);
  }, []);

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem("user");
    localStorage.removeItem("access_token");
    // navigate to explicit login route
    navigate("/login");
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.brandWrap}>
        <div className={styles.logo}>TourConnect</div>

        {/* mobile hamburger */}
        <button
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className={`${styles.hamburger} ${menuOpen ? styles.open : ""}`}
          onClick={() => setMenuOpen((s) => !s)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <ul
        className={`${styles.navLinks} ${menuOpen ? styles.mobileOpen : ""}`}
        onClick={() => setMenuOpen(false)}
      >
        <li>
          <NavLink
            to="/home"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/tours"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            Tours
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/book"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            Book Tour
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/bookings"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            My Bookings
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/contact"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            Contact
          </NavLink>
        </li>
        <li>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default CustomerNavbar;
