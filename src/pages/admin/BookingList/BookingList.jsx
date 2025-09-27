import React, { useEffect, useState } from "react";
import api from "../../../api/setupaxios";
import styles from "./bookinglist.module.css";

const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/api/admin/bookings");
      // Defensive: ensure we always store an array
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(
        "fetchBookings error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      setError("Failed to load bookings.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?"))
      return;
    try {
      await api.delete(`/api/admin/bookings/${id}`);
      // Use functional update and guard against non-array state
      setBookings((prev) =>
        Array.isArray(prev) ? prev.filter((b) => b.id !== id) : []
      );
    } catch (err) {
      console.error(
        "Delete booking error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      alert("Error deleting booking.");
    }
  };

  // Update booking status
  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/api/admin/bookings/${id}/status`, {
        status: newStatus,
      });
      // Functional update and guard
      setBookings((prev) =>
        Array.isArray(prev)
          ? prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
          : prev
      );
    } catch (err) {
      console.error(
        "Update status error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      alert("Error updating status.");
    }
  };

  // Export bookings as Excel
  const handleExport = async () => {
    try {
      const res = await api.get("/api/admin/bookings/export", {
        responseType: "blob",
      });

      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "bookings.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(
        "Export error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      alert("Error exporting bookings.");
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <p className={styles.loading}>Loading bookings...</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  // Safe bookings variable so we never try to read .length on null
  const safeBookings = Array.isArray(bookings) ? bookings : [];

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>All Bookings</h2>
      <div className={styles.actions}>
        <button className={styles.exportBtn} onClick={handleExport}>
          Export to Excel
        </button>
      </div>
      {safeBookings.length === 0 ? (
        <p>No bookings currently</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tour</th>
              <th>Customer</th>
              <th>Email</th>
              <th>People Accompanied</th>
              <th>Status</th>
              <th>Booked On</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {safeBookings.map((booking) => {
              // be defensive about date fields (created_at or createdAt)
              const bookedOnRaw =
                booking &&
                (booking.created_at ?? booking.createdAt ?? booking.date);
              const bookedOn = bookedOnRaw
                ? new Date(bookedOnRaw).toLocaleDateString()
                : "-";

              const statusValue =
                booking && booking.status ? booking.status : "pending";

              // show tour name fallback if missing
              const tourName =
                booking?.tour_name ??
                booking?.tourName ??
                booking?.tour ??
                booking?.TourName ??
                "Tour Deleted";

              return (
                <tr
                  key={booking.id}
                  className={
                    booking && booking.status === "cancelled"
                      ? styles.cancelled
                      : ""
                  }
                >
                  <td>{booking.id}</td>
                  <td>{tourName}</td>
                  <td>{booking.full_name}</td>
                  <td>{booking.email}</td>
                  <td>{booking.number_of_people}</td>
                  <td>
                    <select
                      value={statusValue}
                      disabled={statusValue === "cancelled"}
                      onChange={(e) =>
                        handleStatusChange(booking.id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="paid">Paid</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                  <td>{bookedOn}</td>
                  <td>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(booking.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BookingList;
