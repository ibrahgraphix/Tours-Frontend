// src/pages/admin/AddTour.jsx
import React, { useState, useRef } from "react";
import axios from "../../../API/setupaxios"; // uses your centralized axios (baseURL + X-User-Email)
import styles from "./addtour.module.css";

const AddTour = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    datetime: "",
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setFormData((s) => ({
        ...s,
        image: files && files[0] ? files[0] : null,
      }));
    } else {
      setFormData((s) => ({ ...s, [name]: value }));
    }
  };

  const validate = () => {
    let tempErrors = {};
    if (!formData.name) tempErrors.name = "Tour name is required";
    if (!formData.description)
      tempErrors.description = "Description is required";
    if (!formData.price) tempErrors.price = "Price is required";
    if (!formData.datetime) tempErrors.datetime = "Date & time is required";
    if (!formData.image) tempErrors.image = "Image is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const clearForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      datetime: "",
      image: null,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    if (!validate()) return;

    const fd = new FormData();
    fd.append("name", formData.name);
    fd.append("description", formData.description);
    fd.append("price", formData.price);
    fd.append("datetime", formData.datetime);
    fd.append("image", formData.image);

    try {
      setLoading(true);
      // axios instance (setupAxios) has baseURL set to backend (http://localhost:3000)
      // and attaches X-User-Email automatically from localStorage.
      const res = await axios.post("/api/tours", fd, {
        // Let the browser set the proper multipart boundary header; don't set Content-Type manually.
        timeout: 30000,
      });

      // success
      setSuccessMessage("Tour added successfully!");
      setErrors({});
      clearForm();
    } catch (err) {
      console.error("AddTour error:", err);

      // Prefer structured backend error if present
      if (err?.response) {
        const status = err.response.status;
        const data = err.response.data;

        // Common helpful messages
        if (status === 403) {
          alert("You do not have permission to add tours.");
        } else if (status === 400) {
          // backend validation - show message if present
          const msg = data?.error || data?.message || "Invalid tour data.";
          alert(msg);
        } else if (status >= 500) {
          // server error - show helpful message
          alert("Server error while creating tour. Check server logs.");
        } else {
          // fallback
          const msg = data?.error || data?.message || JSON.stringify(data);
          alert(msg || "Failed to add tour.");
        }
      } else if (err?.request) {
        // network error (no response)
        alert(
          "Network error: could not reach server. Is backend running on :3000?"
        );
      } else {
        // other
        alert("An error occurred: " + (err.message || "unknown error"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Add New Tour</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Name */}
        <div className={styles.field}>
          <label>Tour Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? styles.errorInput : ""}
          />
          {errors.name && <div className={styles.error}>{errors.name}</div>}
        </div>

        {/* Description */}
        <div className={styles.field}>
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? styles.errorInput : ""}
          />
          {errors.description && (
            <div className={styles.error}>{errors.description}</div>
          )}
        </div>

        {/* Price */}
        <div className={styles.field}>
          <label>Price</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className={errors.price ? styles.errorInput : ""}
          />
          {errors.price && <div className={styles.error}>{errors.price}</div>}
        </div>

        {/* Date */}
        <div className={styles.field}>
          <label>Date & Time</label>
          <input
            type="datetime-local"
            name="datetime"
            value={formData.datetime}
            onChange={handleChange}
            className={errors.datetime ? styles.errorInput : ""}
          />
          {errors.datetime && (
            <div className={styles.error}>{errors.datetime}</div>
          )}
        </div>

        {/* Image Upload */}
        <div className={styles.field}>
          <label>Image</label>
          <input
            ref={fileInputRef}
            type="file"
            name="image"
            accept="image/*"
            onChange={handleChange}
            className={errors.image ? styles.errorInput : ""}
          />
          {errors.image && <div className={styles.error}>{errors.image}</div>}
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? "Adding..." : "Add Tour"}
        </button>

        {successMessage && (
          <div className={styles.success}>{successMessage}</div>
        )}
      </form>
    </div>
  );
};

export default AddTour;
