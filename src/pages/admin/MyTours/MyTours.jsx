// src/pages/admin/MyTours.jsx
import React, { useEffect, useState } from "react";
import api from "../../../API/setupAxios"; // use centralized axios instance
import styles from "./mytours.module.css";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ??
  "https://hxskxogftihthqdkxwrq.supabase.co";
const SUPABASE_BUCKET = import.meta.env.VITE_SUPABASE_BUCKET ?? "tours-images";
const SUPABASE_PUBLIC_BASE = `${SUPABASE_URL.replace(
  /\/$/,
  ""
)}/storage/v1/object/public/${SUPABASE_BUCKET}/`;

function buildImageUrl(raw) {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return SUPABASE_PUBLIC_BASE + encodeURIComponent(trimmed);
}

const MyTours = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTours = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/api/admin/my-tours");
      const data = Array.isArray(res?.data) ? res.data : [];
      setTours(data);
    } catch (err) {
      console.error("fetchTours error:", err?.response ?? err);
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        err?.response?.data?.error?.Message;
      if (serverMsg) setError(serverMsg);
      else if (err?.response?.status === 401)
        setError("Unauthorized — please login as admin.");
      else setError("Failed to load tours.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tour?")) return;
    try {
      await api.delete(`/api/admin/my-tours/${id}`);
      setTours((prev) =>
        Array.isArray(prev) ? prev.filter((t) => t.id !== id) : []
      );
    } catch (err) {
      console.error("delete error:", err?.response ?? err);
      alert(err?.response?.data?.message ?? "Error deleting tour.");
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.get("/api/admin/my-tours/export", {
        responseType: "blob",
      });
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "my_tours.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error("export error:", err?.response ?? err);
      alert(err?.response?.data?.message ?? "Error exporting tours.");
    }
  };

  useEffect(() => {
    fetchTours();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <p className={styles.loading}>Loading tours...</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>My Tours</h2>
      <div className={styles.actions}>
        <button className={styles.exportBtn} onClick={handleExport}>
          Export to Excel
        </button>
      </div>
      {tours.length === 0 ? (
        <p>No tours found.</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Tour Date</th>
              <th>Price</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tours.map((tour) => (
              <tr key={tour.id}>
                <td>{tour.id}</td>
                <td>{tour.name}</td>
                <td>{tour.description}</td>
                <td>
                  {tour.date ? new Date(tour.date).toLocaleString() : "-"}
                </td>
                <td>
                  {typeof tour.price === "number"
                    ? `$${tour.price.toFixed(2)}`
                    : tour.price}
                </td>
                <td>
                  {tour.image_url ? (
                    <img
                      src={buildImageUrl(tour.image_url)}
                      alt={tour.name}
                      className={styles.tourImage}
                      onError={(e) => {
                        console.warn("Image failed to load:", tour.image_url);
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : null}
                </td>
                <td>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(tour.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyTours;
