// src/pages/UserEntry/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./login.module.css";
import api, { refreshAxiosAuth } from "../../api/setupaxios";
import { LOGIN_ERROR_MESSAGES } from "../../constants/messeges";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/api/login", { email, password });

      const body = res?.data ?? {};
      const data = body?.data ?? body;
      const userObj = data?.user ?? body?.user ?? body;
      const accessToken =
        data?.access_token ??
        data?.accessToken ??
        body?.access_token ??
        body?.token ??
        null;

      if (!userObj || typeof userObj !== "object") {
        throw new Error("Invalid login response");
      }

      localStorage.setItem("user", JSON.stringify(userObj));
      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
      } else {
        localStorage.removeItem("access_token");
      }

      refreshAxiosAuth();

      if (userObj.is_superadmin) {
        navigate("/admin/admin-users");
      } else if (userObj.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    } catch (error) {
      console.error("Login failed:", error);

      const errorData = error?.response?.data;
      const code = errorData?.error?.errorCode;
      const fallbackMessage = errorData?.error?.Message;

      const message =
        LOGIN_ERROR_MESSAGES[code] ||
        fallbackMessage ||
        LOGIN_ERROR_MESSAGES.DEFAULT;

      alert(message);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {/* Title on the left */}
        <h1>Login</h1>
        {/* Home button on the right */}
        <button
          type="button"
          className={styles.homeBtn}
          onClick={() => navigate("/")}
        >
          Home
        </button>
      </header>

      <div className={styles.container}>
        <div className={styles.logo}></div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. user@gmail.com"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Password</label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={styles.input}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className={styles.eyeBtn}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.loginBtn}>
            Login
          </button>
          <button
            type="button"
            className={styles.googleBtn}
            onClick={() => navigate("/signup")}
          >
            <span>Sign Up</span>
          </button>
        </form>
      </div>

      <footer className={styles.footer}>
        <p>© Tours Connect. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Login;
