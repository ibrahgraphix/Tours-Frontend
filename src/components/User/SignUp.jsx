// src/pages/UserEntry/SignupPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./login.module.css";
import api from "../../API/setupaxios"; // NOTE: match folder casing to the file system
import { SIGNUP_ERROR_MESSAGES } from "../../constants/messeges";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const SignUp = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");

  // company-related states
  const [companies, setCompanies] = useState([]); // list from backend
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [companiesError, setCompaniesError] = useState(null);

  const [selectedCompanyId, setSelectedCompanyId] = useState(""); // string or number
  const [companyName, setCompanyName] = useState(""); // free-text input when company not listed
  const [creatingCompany, setCreatingCompany] = useState(false); // toggles free-text input

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // DEBUG: show which API base is being used (useful for your friend)
  useEffect(() => {
    try {
      if (api && api.defaults && api.defaults.baseURL) {
        console.info(
          "[SignupPage] api.defaults.baseURL:",
          api.defaults.baseURL
        );
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // fetch companies on mount
  useEffect(() => {
    let mounted = true;
    const fetchCompanies = async () => {
      setLoadingCompanies(true);
      setCompaniesError(null);
      try {
        const res = await api.get("/api/companies");
        const list = res?.data?.companies ?? res?.data ?? [];
        if (mounted) {
          setCompanies(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error("Failed to load companies from /api/companies:", err);
        if (mounted) {
          setCompanies([]);
          setCompaniesError(
            "Could not load companies. You can type your company name below."
          );
        }
      } finally {
        if (mounted) setLoadingCompanies(false);
      }
    };
    fetchCompanies();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedCompanyId === "create_new") {
      setCreatingCompany(true);
      setCompanyName("");
    } else {
      setCreatingCompany(false);
      if (selectedCompanyId !== "") {
        setCompanyName("");
      }
    }
  }, [selectedCompanyId]);

  // Cleaned and debug-friendly submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const companyIdToSend =
        selectedCompanyId && selectedCompanyId !== "create_new"
          ? parseInt(selectedCompanyId, 10)
          : null;
      const companyNameToSend =
        creatingCompany && companyName.trim().length > 0
          ? companyName.trim()
          : null;

      if (!companyIdToSend && !companyNameToSend) {
        if (!loadingCompanies && companies.length > 0) {
          alert(
            "Please select your company from the list, or choose 'My company is not listed'."
          );
          setLoading(false);
          return;
        }
        if (companies.length === 0 && !companyNameToSend) {
          alert("Please enter your company name (no company list available).");
          setLoading(false);
          return;
        }
      }

      // Build raw payload then remove null/empty keys (many servers reject null)
      const rawPayload = {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        mobile_number: mobileNumber,
        company_id: companyIdToSend,
        company_name: companyNameToSend,
      };

      const payload = Object.entries(rawPayload).reduce((acc, [k, v]) => {
        // Keep 0 and false, but drop null, undefined, and empty string
        if (v === 0 || v === false) {
          acc[k] = v;
        } else if (v !== null && v !== undefined && String(v).trim() !== "") {
          acc[k] = v;
        }
        return acc;
      }, {});

      console.info(
        "[Signup] Sending payload:",
        payload,
        "to",
        api?.defaults?.baseURL + "/api/signup"
      );

      const res = await api.post("/api/signup", payload);

      console.info("[Signup] Response:", res?.status, res?.data);

      const statusOK = res?.status === 201 || res?.data?.success === true;
      if (statusOK) {
        alert("Account created. You can now log in.");
        navigate("/login");
        return;
      }

      const message = res?.data?.message || "Signup failed. Please try again.";
      alert(message);
    } catch (error) {
      console.error("Signup error full:", error);

      if (error?.response) {
        console.error("[Signup] response.status:", error.response.status);
        console.error("[Signup] response.data:", error.response.data);

        // Present server-provided message if available
        const serverMsg =
          (error.response.data &&
            (error.response.data.message ||
              JSON.stringify(error.response.data))) ||
          `Status ${error.response.status}`;

        // If 404, hint about the base URL and route
        if (error.response.status === 404) {
          const base = api?.defaults?.baseURL || "(unknown)";
          alert(
            `Signup route not found (404). The frontend is calling: ${base}/api/signup\n` +
              "Make sure the backend exposes /api/signup or update the frontend route."
          );
          setLoading(false);
          return;
        }

        // If 400, show server validation details
        if (error.response.status === 400) {
          alert("Server validation error: " + serverMsg);
          setLoading(false);
          return;
        }

        // Generic server error message
        alert("Server rejected request: " + serverMsg);
      } else {
        // network / CORS / timeout
        alert("Network error: " + (error?.message || "Unknown error"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Sign Up</h1>
      </header>

      <div className={styles.container}>
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* first/last name, email, password, mobile number, company selection (unchanged) */}
          <div className={styles.inputGroup}>
            <label>First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter your first name"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter your last name"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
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
                placeholder="Create a password"
                className={styles.input}
                required
                aria-label="Create password"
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

          <div className={styles.inputGroup}>
            <label>Mobile Number</label>
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Enter your mobile number"
              className={styles.input}
              required
            />
          </div>

          {/* Company selection UI (unchanged) */}
          <div className={styles.inputGroup}>
            <label>Company</label>

            {loadingCompanies ? (
              <div className={styles.small}>Loading companies…</div>
            ) : companiesError ? (
              <div>
                <div className={styles.small} style={{ marginBottom: 8 }}>
                  {companiesError}
                </div>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter your company name"
                  className={styles.input}
                  required
                />
              </div>
            ) : companies.length === 0 ? (
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name"
                className={styles.input}
                required
              />
            ) : (
              <div>
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className={styles.input}
                  required={!creatingCompany}
                >
                  <option value="">Select your company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  <option value="create_new">My company is not listed</option>
                </select>

                {creatingCompany && (
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter your company name"
                    className={styles.input}
                    required
                    style={{ marginTop: 8 }}
                  />
                )}
              </div>
            )}
          </div>

          <button type="submit" className={styles.loginBtn} disabled={loading}>
            {loading ? "Signing up..." : "Sign Up"}
          </button>

          <button
            type="button"
            className={styles.googleBtn}
            onClick={() => navigate("/login")}
          >
            <span>Go to Login</span>
          </button>
        </form>
      </div>

      <footer className={styles.footer}>
        <p>© Tours Connect. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default SignUp;
