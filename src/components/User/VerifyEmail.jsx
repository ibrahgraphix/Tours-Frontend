// src/pages/UserEntry/VerifyEmail.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "./VerifyEmail.module.css";
import { verifyEmail } from "../../API/auth";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = location?.state?.email ?? "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidCode = (c) => /^\d{6}$/.test(c);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email) return alert("Please enter your email.");
    if (!isValidCode(code)) return alert("Enter a 6-digit numeric code.");

    setLoading(true);
    try {
      await verifyEmail(email, code);
      alert("Email verified. You can now login.");
      navigate("/login");
    } catch (err) {
      console.error("Verify error:", err);
      alert(err?.message || "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Verify Email</h1>
      </header>
      <div className={styles.container}>
        <form onSubmit={handleVerify} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Verification Code</label>
            <input
              type="text"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="6-digit code"
              className={styles.input}
              required
              maxLength={6}
            />
          </div>

          <button type="submit" className={styles.verifyBtn} disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </button>
        </form>
      </div>
      <footer className={styles.footer}>
        <p>© Tours Connect. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default VerifyEmail;
