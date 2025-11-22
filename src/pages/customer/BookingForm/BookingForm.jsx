// src/pages/booking/BookingForm.jsx
import React, { useState, useEffect } from "react";
import styles from "./bookingform.module.css";
// Use the configured axios instance instead of raw axios
import api from "../../../api/setupaxios";

const BookingForm = ({ onBookingSuccess }) => {
  const selectedTour = JSON.parse(localStorage.getItem("selectedTour") || "{}");

  // helper to read logged user and normalize fields
  const getStoredUser = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      if (!u) return null;
      const email = u.email || u.email_address || u.emailAddress || "";
      const fullName =
        u.full_name ||
        u.fullName ||
        `${u.first_name || u.firstName || ""} ${
          u.last_name || u.lastName || ""
        }`.trim();
      return { email, fullName };
    } catch (e) {
      return null;
    }
  };

  const storedUser = getStoredUser();
  const userPresent = !!(
    storedUser &&
    (storedUser.email || storedUser.fullName)
  );

  const [formData, setFormData] = useState({
    tour_id: selectedTour.id || 0,
    company_id: selectedTour.company_id || 0,
    full_name: storedUser?.fullName || "",
    email: storedUser?.email || "",
    number_of_people: 1,
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // keep formData in sync when selected tour id/company change (use primitives to avoid infinite loops)
  useEffect(() => {
    const stored = getStoredUser();
    setFormData((prev) => ({
      ...prev,
      tour_id: selectedTour.id || prev.tour_id,
      company_id: selectedTour.company_id || prev.company_id,
      full_name: stored?.fullName ?? prev.full_name,
      email: stored?.email ?? prev.email,
    }));
    // run when actual tour id or company id changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTour.id, selectedTour.company_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // If full_name/email are coming from a logged-in user, keep them read-only.
    if (userPresent && (name === "full_name" || name === "email")) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "number_of_people" ||
        name === "tour_id" ||
        name === "company_id"
          ? parseInt(value, 10)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Use the configured api instance — baseURL already set in setupaxios.js
      const res = await api.post("/api/bookings", formData);

      // If backend sends a message, show it; otherwise show generic success
      const backendMsg = res?.data?.message ?? null;
      setSuccessMessage(
        backendMsg || "🎉 Booking confirmed! We'll contact you soon."
      );
      setErrorMessage("");

      // Reset visible fields but keep tour/company and logged user for quick rebook
      const stored = getStoredUser();
      setFormData({
        tour_id: selectedTour.id || 0,
        company_id: selectedTour.company_id || 0,
        full_name: stored?.fullName || "",
        email: stored?.email || "",
        number_of_people: 1,
      });

      // Notify parent component if provided (same-page refresh)
      if (onBookingSuccess) onBookingSuccess();

      // ALSO notify other parts of the app:
      // - set a localStorage flag (useful for multi-tab)
      // - dispatch a custom event (useful for same-tab listeners)
      try {
        localStorage.setItem("refreshBookings", "true");
        window.dispatchEvent(new Event("bookingsUpdated"));
      } catch (e) {
        // ignore storage errors (e.g., private mode)
      }
    } catch (error) {
      // Helpful debug output
      console.error("Booking error (full):", error);
      console.error(
        "Booking error (response):",
        error?.response?.status,
        error?.response?.data
      );

      // Show user-friendly message (prefer backend-provided error if present)
      if (error.response && error.response.data) {
        const data = error.response.data;
        const msg =
          data.error ??
          data.message ??
          (typeof data === "string" ? data : null) ??
          `Failed to book (status ${error.response.status}).`;
        setErrorMessage(msg);
      } else {
        setErrorMessage(
          error.message || "Failed to book. Please check your connection."
        );
      }
      setSuccessMessage("");
    }
  };

  return (
    <div className={styles.background}>
      <div className={styles.overlay}>
        <div className={styles.container}>
          <h2>Book Your Tour</h2>

          <form onSubmit={handleSubmit} className={styles.form}>
            <label>
              Tour:
              <input type="text" value={selectedTour.name || ""} readOnly />
            </label>

            {/* Hidden inputs are kept for form semantics, but the actual submit uses formData */}
            <input type="hidden" name="tour_id" value={formData.tour_id} />
            <input
              type="hidden"
              name="company_id"
              value={formData.company_id}
            />

            <label>
              Full Name:
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
                readOnly={userPresent}
                placeholder={userPresent ? "" : "Enter your full name"}
              />
            </label>

            <label>
              Email:
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                readOnly={userPresent}
                placeholder={userPresent ? "" : "you@example.com"}
              />
            </label>

            <label>
              Number of People:
              <input
                type="number"
                name="number_of_people"
                value={formData.number_of_people}
                onChange={handleChange}
                min="1"
                required
              />
            </label>

            <button type="submit" className={styles.submitBtn}>
              Confirm Booking
            </button>
          </form>

          {successMessage && <p className={styles.success}>{successMessage}</p>}
          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
