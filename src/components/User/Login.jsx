// src/pages/UserEntry/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./login.module.css";
import { FaUniversity, FaEye, FaEyeSlash } from "react-icons/fa";
import { loginUser } from "../../api/auth";
import { LOGIN_ERROR_MESSAGES } from "../../constants/messeges";
import { refreshAxiosAuth } from "../../api/setupaxios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser(email, password);
      // res is an axios response. Backend returns body like:
      // { success: true, message: "...", data: { user: {...}, access_token: "..." } }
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

      // store user and access token (refresh token is HttpOnly cookie handled by server)
      localStorage.setItem("user", JSON.stringify(userObj));
      if (accessToken) {
        localStorage.setItem("access_token", accessToken);
      } else {
        localStorage.removeItem("access_token");
      }

      // update axios defaults to include Authorization + X-User-Email
      refreshAxiosAuth();

      // Redirect based on role / flag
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
        <h1>Login</h1>
      </header>
      <div className={styles.container}>
        <div className={styles.logo}>
          <FaUniversity className={styles.icon} />
        </div>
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
