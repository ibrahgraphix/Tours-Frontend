// src/pages/customer/MyBookings.jsx
import React, { useEffect, useState, useCallback } from "react";
import styles from "./mybookings.module.css";
// use configured api instance (same baseURL logic as BookingForm)
import api from "../../../api/setupaxios";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const email = user?.email || "";

  const fetchBookings = useCallback(async () => {
    if (!email) {
      setBookings([]);
      return;
    }
    try {
      const res = await api.get(`/api/bookings/${encodeURIComponent(email)}`);

      let dataArray = [];
      if (Array.isArray(res.data)) {
        dataArray = res.data;
      } else if (res.data.booking) {
        dataArray = [res.data.booking];
      } else if (res.data.bookings) {
        dataArray = res.data.bookings;
      } else if (res.data.data && Array.isArray(res.data.data)) {
        dataArray = res.data.data;
      } else {
        // fallback, attempt to use res.data directly if it's an array
        if (Array.isArray(res.data)) dataArray = res.data;
      }

      const bookingsWithTourInfo = dataArray.map((bk) => ({
        ...bk,
        tour_name: bk.tour?.name || bk.tour_name || "Unknown Tour",
        tour_date: bk.tour?.date || bk.date || bk.created_at,
      }));

      setBookings(bookingsWithTourInfo);
      setErrorMessage("");
      // clear refresh flag (so other tabs know we've processed it)
      try {
        localStorage.removeItem("refreshBookings");
      } catch (e) {}
    } catch (err) {
      console.error("fetchBookings error:", err);
      // keep bookings empty but do not show the error message when there are no bookings.
      // we still store the message so it can be shown if/when bookings are present.
      setErrorMessage("Failed to load bookings.");
      setBookings([]);
    }
  }, [email]);

  const cancelBooking = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?"))
      return;
    try {
      await api.patch(`/api/bookings/${id}/cancel`);
      // refresh after cancel
      fetchBookings();
    } catch (err) {
      console.error("cancelBooking error:", err);
      alert("Failed to cancel booking.");
    }
  };

  useEffect(() => {
    // initial fetch
    fetchBookings();

    // handler for storage events (other tabs)
    const handleStorageChange = (e) => {
      if (e?.key === "refreshBookings" && e?.newValue === "true") {
        fetchBookings();
      }
    };

    // custom event for same-tab updates
    const handleCustomUpdate = () => {
      // check localStorage flag if desired, but just fetch
      fetchBookings();
      try {
        localStorage.removeItem("refreshBookings");
      } catch (e) {}
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("bookingsUpdated", handleCustomUpdate);

    // If another component in same tab set the flag (no storage event fired),
    // check the flag once on mount and fetch if needed.
    try {
      if (localStorage.getItem("refreshBookings") === "true") {
        fetchBookings();
        localStorage.removeItem("refreshBookings");
      }
    } catch (e) {
      // ignore
    }

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("bookingsUpdated", handleCustomUpdate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchBookings]);

  return (
    <div className={styles.background}>
      <div className={styles.overlay}>
        <div className={styles.container}>
          <h2>My Bookings</h2>

          {/* Only show the error message when there are bookings (so user doesn't see both messages). */}
          {errorMessage && bookings.length > 0 && (
            <p className={styles.error}>{errorMessage}</p>
          )}

          {bookings.length === 0 ? (
            <p className={styles.empty}>You have no bookings yet.</p>
          ) : (
            <table className={styles.bookingTable}>
              <thead>
                <tr>
                  <th>Tour Name</th>
                  <th>Tour Date</th>
                  <th>Number of People</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((bk) => {
                  const isPaidOrCompleted =
                    bk.status === "paid" || bk.status === "completed";
                  return (
                    <tr key={bk.id}>
                      <td>{bk.tour_name}</td>
                      <td>
                        {bk.tour_date
                          ? new Date(bk.tour_date).toLocaleDateString() +
                            " " +
                            new Date(bk.tour_date).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "N/A"}
                      </td>
                      <td>{bk.number_of_people}</td>
                      <td
                        className={
                          bk.status === "paid"
                            ? styles.paid
                            : bk.status === "cancelled"
                            ? styles.cancelled
                            : styles.unpaid
                        }
                      >
                        {bk.status}
                      </td>
                      <td>
                        {bk.status === "cancelled" ? null : (
                          <button
                            className={styles.cancelButton}
                            onClick={() => cancelBooking(bk.id)}
                            disabled={isPaidOrCompleted}
                            title={
                              isPaidOrCompleted
                                ? "Cannot cancel a paid or completed booking"
                                : "Cancel booking"
                            }
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookings;
