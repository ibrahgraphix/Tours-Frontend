import React, { useEffect, useRef, useState } from "react";
import api from "../../../api/setupaxios";
import * as XLSX from "xlsx";
import styles from "./paymentstatus.module.css";

const PaymentStatus = () => {
  const [payments, setPayments] = useState([]);
  const hiddenBookingsRef = useRef([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const getBookingIdFrom = (p) =>
    p.booking_id ??
    p.bookingId ??
    p.BookingID ??
    p.BookingId ??
    p.booking ??
    p.Booking ??
    0;

  const normalize = (p) => {
    const booking_id = getBookingIdFrom(p) || 0;
    const ID = p.id ?? p.ID ?? p.payment_id ?? 0;
    const customer_name = p.customer_name ?? p.customerName ?? "";
    // fallback: ensure we display a friendly string when the tour was deleted
    const rawTourName =
      p.tour_name ?? p.tourName ?? p.tour ?? p.TourName ?? p.tourname ?? "";
    const tour_name =
      rawTourName && String(rawTourName).trim() !== ""
        ? rawTourName
        : "Tour Deleted";

    const amountVal = p.amount ?? p.Amount ?? 0;
    const amount = amountVal === 0 ? 0 : amountVal;
    const method = p.method ?? p.Method ?? "";
    const status = p.status ?? p.Status ?? (ID && ID > 0 ? "paid" : "unpaid");
    const verified = p.verified ?? p.Verified ?? false;
    const date =
      p.date ?? p.created_at ?? p.createdAt ?? new Date().toISOString();

    return {
      ID,
      booking_id,
      customer_name,
      tour_name,
      amount,
      method,
      status,
      verified,
      date,
    };
  };

  const saveHidden = (h) => {
    localStorage.setItem("hiddenBookingIds", JSON.stringify(h));
  };

  const loadHidden = () => {
    try {
      const saved = localStorage.getItem("hiddenBookingIds");
      if (saved) {
        hiddenBookingsRef.current = JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error loading hidden bookings:", e);
      hiddenBookingsRef.current = [];
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/api/payments");
      const arr = Array.isArray(res.data) ? res.data : [];
      const normalized = arr.map((p) => normalize(p));
      // Filter out hidden bookings using ref
      const filtered = normalized.filter(
        (p) => !hiddenBookingsRef.current.includes(p.booking_id)
      );
      setPayments(filtered);
      return filtered;
    } catch (err) {
      console.error(
        "fetchPayments error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      if (err?.response?.status === 401)
        setError("Unauthorized — please login as admin.");
      else setError("Failed to load payments.");
      setPayments([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (row) => {
    try {
      const booking_id =
        row.booking_id ?? row.bookingId ?? row.BookingID ?? row.BookingId ?? 0;
      if (!booking_id || booking_id <= 0) {
        alert("Invalid booking id. Can't save payment.");
        return;
      }

      const cleanedAmount =
        row.amount === "" || row.amount === null ? 0 : Number(row.amount) || 0;
      const cleanedMethod = (row.method || "").trim();

      if (row.ID && row.ID > 0) {
        const payload = { amount: cleanedAmount, method: cleanedMethod };
        await api.put(`/api/payments/${row.ID}/update`, payload);
        await fetchPayments();
        alert("Payment updated successfully");
      } else {
        const payload = {
          booking_id: booking_id,
          amount: cleanedAmount,
          method: cleanedMethod,
        };
        await api.post("/api/payments", payload);
        await fetchPayments();
        alert("Payment saved successfully");
      }
    } catch (err) {
      console.error(
        "handleSave error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      const msg = err?.response?.data?.message ?? "Failed to save payment.";
      alert(msg);
    }
  };

  const handleDelete = async (id, booking_id) => {
    if (!window.confirm("Delete this payment row?")) return;

    const beforePayments = [...payments];

    // Optimistic removal
    setPayments((prev) => prev.filter((p) => p.booking_id !== booking_id));

    let success = true;
    try {
      if (id && id > 0) {
        await api.delete(`/api/payments/${id}`);
      }

      // Add to hidden bookings ref (immediate)
      hiddenBookingsRef.current = [...hiddenBookingsRef.current, booking_id];
      saveHidden(hiddenBookingsRef.current);

      alert(
        id > 0 ? "Payment deleted successfully" : "Row removed (local only)"
      );
    } catch (err) {
      console.error(
        "delete error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      success = false;
      if (err?.response?.status === 404 && id > 0) {
        // Still success for 404
        hiddenBookingsRef.current = [...hiddenBookingsRef.current, booking_id];
        saveHidden(hiddenBookingsRef.current);
        alert("Payment already deleted on server");
      } else {
        // Revert on other errors
        setPayments(beforePayments);
        alert(err?.response?.data?.message ?? "Failed to delete payment.");
      }
    }

    if (success) {
      // Refresh the list (filtered)
      await fetchPayments();
    }
  };

  const handleVerify = async (id) => {
    if (!id || id <= 0) {
      alert("No payment to verify.");
      return;
    }
    if (!window.confirm("Mark this payment as verified?")) return;
    try {
      await api.put(`/api/payments/${id}/verify`);
      await fetchPayments();
      alert("Payment verified");
    } catch (err) {
      console.error(
        "verify error:",
        err?.response?.status,
        err?.response?.data ?? err
      );
      alert("Failed to verify payment.");
    }
  };

  const handleExport = () => {
    const exportData = payments.map((p) => ({
      "Booking ID": p.booking_id,
      "Customer Name": p.customer_name,
      "Tour Name": p.tour_name,
      Amount: p.amount,
      Method: p.method,
      Status: p.status,
      Verified: p.verified ? "Yes" : "No",
      Date: new Date(p.date).toLocaleDateString(),
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");
    XLSX.writeFile(workbook, "Payments.xlsx");
  };

  const filteredPayments = payments.filter((p) => {
    const statusCheck = statusFilter ? p.status === statusFilter : true;
    const fromCheck = fromDate ? new Date(p.date) >= new Date(fromDate) : true;
    const toCheck = toDate ? new Date(p.date) <= new Date(toDate) : true;
    return statusCheck && fromCheck && toCheck;
  });

  useEffect(() => {
    loadHidden();
    fetchPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <p className={styles.loading}>Loading payments...</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>Payment Status</h2>

      <div className={styles.filters}>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <button onClick={fetchPayments}>Refresh</button>
        <button onClick={handleExport}>Excel</button>
      </div>

      {filteredPayments.length === 0 ? (
        <p>No payments found.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Tour</th>
                <th>Amount($)</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((p) => (
                <tr key={`${p.booking_id}-${p.ID}`}>
                  <td>{p.booking_id}</td>
                  <td>{p.customer_name}</td>
                  <td>{p.tour_name}</td>
                  <td>
                    <input
                      type="number"
                      value={p.amount === 0 ? "" : p.amount}
                      onChange={(e) =>
                        setPayments((prev) =>
                          prev.map((pay) =>
                            pay.booking_id === p.booking_id
                              ? {
                                  ...pay,
                                  amount:
                                    e.target.value.trim() === ""
                                      ? ""
                                      : parseFloat(e.target.value) || 0,
                                }
                              : pay
                          )
                        )
                      }
                    />
                  </td>
                  <td>
                    <select
                      value={p.method ?? ""}
                      onChange={(e) =>
                        setPayments((prev) =>
                          prev.map((pay) =>
                            pay.booking_id === p.booking_id
                              ? { ...pay, method: e.target.value }
                              : pay
                          )
                        )
                      }
                    >
                      <option value="">Select Method</option>
                      <option value="Mobile Money">Mobile Money</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Card Payment">Card Payment</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </td>
                  <td>{p.status}</td>
                  <td>{new Date(p.date).toLocaleDateString()}</td>
                  <td className={styles.actions}>
                    <button
                      className={styles.saveBtn}
                      onClick={() => handleSave(p)}
                    >
                      Save
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(p.ID, p.booking_id)}
                    >
                      Delete
                    </button>
                    <button
                      className={styles.verifyBtn}
                      onClick={() => handleVerify(p.ID)}
                      disabled={!p.ID || p.ID === 0 || p.verified}
                    >
                      Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PaymentStatus;
