// src/components/RouteGuards.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

/**
 * Safely parse stored user
 */
const safeReadUser = () => {
  try {
    const s = localStorage.getItem("user");
    if (!s || s === "undefined" || s === "null") return null;
    return JSON.parse(s);
  } catch (e) {
    console.warn("safeReadUser parse error:", e);
    return null;
  }
};

/**
 * AdminRoute: allow users with role === "admin".
 * If a superadmin hits an admin route, we redirect them to /admin/admin-users
 * (superadmin has its own dedicated page).
 */
export const AdminRoute = ({ children }) => {
  const user = safeReadUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isSuper = Boolean(user.is_superadmin);
  const isAdmin = user.role === "admin";

  if (isSuper) {
    // If superadmin and they are already on admin-users path, allow.
    if (location.pathname.startsWith("/admin/admin-users")) {
      return children;
    }
    // Otherwise redirect superadmin to the standalone Admin Users page.
    return <Navigate to="/admin/admin-users" replace />;
  }

  if (!isAdmin) {
    // not an admin & not superadmin
    return <Navigate to="/login" replace />;
  }
  // Normal admin — allowed
  return children;
};

/**
 * CustomerRoute: allow logged-in users; adjust if only 'customer' should access.
 */
export const CustomerRoute = ({ children }) => {
  const user = safeReadUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  // If you want to restrict strictly to customers only, check role === 'customer'.
  return children;
};
