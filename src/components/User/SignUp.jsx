// src/pages/UserEntry/SignupPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./login.module.css";
import { signupUser } from "../../api/auth";
import api from "../../api/setupaxios";
import { SIGNUP_ERROR_MESSAGES } from "../../constants/messeges";

const SignUp = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  // fetch companies on mount
  useEffect(() => {
    let mounted = true;
    const fetchCompanies = async () => {
      setLoadingCompanies(true);
      setCompaniesError(null);
      try {
        // <-- updated path to match Gin route in main.go
        const res = await api.get("/api/companies");
        // server sends: { success: true, companies: [...] }
        const list = res?.data?.companies ?? res?.data ?? [];
        if (mounted) {
          setCompanies(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        // clearer error message for dev console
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

  // when user picks "create_new" option, show text input
  useEffect(() => {
    if (selectedCompanyId === "create_new") {
      setCreatingCompany(true);
      setCompanyName("");
    } else {
      setCreatingCompany(false);
      // if a numeric id selected we clear typed companyName
      if (selectedCompanyId !== "") {
        setCompanyName("");
      }
    }
  }, [selectedCompanyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // determine whether to send company_id (selected) or company_name (typed)
      const companyIdToSend =
        selectedCompanyId && selectedCompanyId !== "create_new"
          ? parseInt(selectedCompanyId, 10)
          : null;
      const companyNameToSend =
        creatingCompany && companyName.trim().length > 0
          ? companyName.trim()
          : null;

      // optional validation
      if (!companyIdToSend && !companyNameToSend) {
        // if companies list exists and user didn't pick any, force pick
        if (!loadingCompanies && companies.length > 0) {
          alert(
            "Please select your company from the list, or choose 'My company is not listed'."
          );
          setLoading(false);
          return;
        }
        // allow signup without company if you want; here we prompt
        if (companies.length === 0 && !companyNameToSend) {
          alert("Please enter your company name (no company list available).");
          setLoading(false);
          return;
        }
      }

      // call API: signupUser accepts companyName and companyId (both optional)
      const res = await signupUser(
        firstName,
        lastName,
        email,
        password,
        mobileNumber,
        companyNameToSend, // company_name (string) or null
        companyIdToSend // company_id (number) or null
      );

      const statusOK = res?.status === 201 || res?.data?.success === true;
      if (statusOK) {
        alert("Account created. A verification code was sent to your email.");
        navigate("/verify", { state: { email } });
        return;
      }

      const message = res?.data?.message || "Signup failed. Please try again.";
      alert(message);
    } catch (error) {
      console.error("Signup error:", error);
      const errorMsg =
        error?.code && SIGNUP_ERROR_MESSAGES[error.code]
          ? SIGNUP_ERROR_MESSAGES[error.code]
          : error?.message || SIGNUP_ERROR_MESSAGES.DEFAULT;
      alert(errorMsg);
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
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className={styles.input}
              required
            />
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

          {/* Company selection */}
          <div className={styles.inputGroup}>
            <label>Company</label>

            {/* show loading / error / select */}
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
              // no companies yet in DB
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
                  <option value="">-- Select your company --</option>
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
