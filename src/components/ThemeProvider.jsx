// src/components/ThemeProvider.jsx
import React, { createContext, useContext, useEffect, useMemo } from "react";

const defaultTheme = {
  colors: {
    primary: "#009B4D",
    secondary: "#FFCC00",
    background: "#FAF5E9",
    surface: "#FFFFFF",
    text: "#122020",
    muted: "#6B6B6B",
  },
  typography: {
    headingFont: "Montserrat, sans-serif",
    bodyFont: "Open Sans, sans-serif",
    sizes: {
      h1: "2rem",
      h2: "1.5rem",
      h3: "1.25rem",
      body: "1rem",
      small: "0.875rem",
    },
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "40px",
  },

  // layout constants
  layout: {
    headerHeight: "64px",
    sidebarWidth: "240px",
  },
};

const ThemeContext = createContext({ theme: defaultTheme, mode: "customer" });

function applyCssVars(theme, mode = "customer") {
  const root = document.documentElement;
  const c = theme.colors;
  const t = theme.typography;
  const s = theme.spacing;
  const l = theme.layout;

  // colors
  root.style.setProperty("--color-primary", c.primary);
  root.style.setProperty("--color-secondary", c.secondary);
  root.style.setProperty("--color-bg", c.background);
  root.style.setProperty("--color-surface", c.surface);
  root.style.setProperty("--color-text", c.text);
  root.style.setProperty("--color-muted", c.muted);

  // typography
  root.style.setProperty("--font-heading", t.headingFont);
  root.style.setProperty("--font-body", t.bodyFont);

  Object.entries(t.sizes).forEach(([k, v]) => {
    root.style.setProperty(`--font-size-${k}`, v);
  });

  // spacing
  Object.entries(s).forEach(([k, v]) => {
    root.style.setProperty(`--space-${k}`, v);
  });

  // layout
  root.style.setProperty("--header-height", l.headerHeight);
  root.style.setProperty("--sidebar-width", l.sidebarWidth);

  // minor mode-based accents (kept simple)
  root.style.setProperty("--primary-accent", c.primary);
  root.style.setProperty("--accent-boost", c.secondary);
}

/**
 * ThemeProvider
 * - children
 * - theme: partial override (optional)
 * - mode: 'customer' | 'admin' (optional)
 */
export default function ThemeProvider({
  children,
  theme = {},
  mode = "customer",
}) {
  const mergedTheme = useMemo(() => {
    return {
      colors: { ...defaultTheme.colors, ...(theme.colors || {}) },
      typography: { ...defaultTheme.typography, ...(theme.typography || {}) },
      spacing: { ...defaultTheme.spacing, ...(theme.spacing || {}) },
      layout: { ...defaultTheme.layout, ...(theme.layout || {}) },
    };
  }, [theme]);

  useEffect(() => {
    applyCssVars(mergedTheme, mode);
  }, [mergedTheme, mode]);

  return (
    <ThemeContext.Provider value={{ theme: mergedTheme, mode }}>
      {/* Minimal global styles rely on CSS variables set above */}
      <style>{`
        :root { box-sizing: border-box; }
        *, *::before, *::after { box-sizing: inherit; }
        html, body, #root { height: 100%; margin: 0; }
        body { background: var(--color-bg); color: var(--color-text); font-family: var(--font-body); -webkit-font-smoothing:antialiased; }
        h1,h2,h3,h4 { font-family: var(--font-heading); margin: 0 0 var(--space-sm) 0; }
        a { color: inherit; text-decoration: none; }
      `}</style>

      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/** Small shared button component (optional) */
export function SharedButton({ children, variant = "primary", ...props }) {
  const bg =
    variant === "primary"
      ? "var(--color-primary)"
      : variant === "secondary"
      ? "var(--color-secondary)"
      : "transparent";
  const color = variant === "ghost" ? "var(--color-text)" : "#111";
  return (
    <button
      {...props}
      style={{
        background: bg,
        color,
        padding: "10px 14px",
        borderRadius: 8,
        border: variant === "ghost" ? "1px solid rgba(0,0,0,0.06)" : "none",
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
