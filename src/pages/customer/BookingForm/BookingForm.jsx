// src/pages/booking/BookingForm.jsx
import React, { useState, useEffect } from "react";
import styles from "./BookingForm.module.css";
import axios from "axios";

const BookingForm = ({ onBookingSuccess }) => {
  // Get selected tour from localStorage
  const selectedTour = JSON.parse(localStorage.getItem("selectedTour") || "{}");

  const [formData, setFormData] = useState({
    tour_id: selectedTour.id || 0,
    company_id: selectedTour.company_id || 0, // <-- send company_id with booking
    full_name: "",
    email: "",
    number_of_people: 1,
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loggedUser = {
      full_name: "",
      email: "",
    };
    setFormData((prev) => ({
      ...prev,
      full_name: loggedUser.full_name,
      email: loggedUser.email,
    }));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "number_of_people" ||
        name === "tour_id" ||
        name === "company_id"
          ? parseInt(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // POST booking JSON includes company_id now
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/bookings`,
        formData
      );
      setSuccessMessage("🎉 Booking confirmed! We'll contact you soon.");
      setErrorMessage("");

      // Reset form (keep tour & company so user can rebook quickly if needed)
      setFormData({
        tour_id: selectedTour.id || 0,
        company_id: selectedTour.company_id || 0,
        full_name: "",
        email: "",
        number_of_people: 1,
      });

      // Notify parent to refresh bookings
      if (onBookingSuccess) onBookingSuccess();
    } catch (error) {
      console.error("Booking error:", error);
      // show backend message when available
      if (error.response && error.response.data && error.response.data.error) {
        const msg = error.response.data.error
          ? typeof error.response.data.error === "string"
            ? error.response.data.error
            : error.response.data.error.message
          : null;
        setErrorMessage(msg || "Failed to book. Please try again.");
      } else {
        setErrorMessage("Failed to book. Please try again.");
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

            {/* Hidden inputs so formData contains tour_id and company_id */}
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
