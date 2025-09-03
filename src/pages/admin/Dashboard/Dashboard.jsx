import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../API/setupAxios";
import styles from "./Dashboard.module.css";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await api.get("/api/admin/dashboard");
        if (mounted) setData(res.data);
      } catch (err) {
        console.error(err);
        if (mounted) setError("Failed to load dashboard");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  if (!data) return <div>{loading ? "Loading..." : error}</div>;

  const bookingsData = {
    labels: MONTH_LABELS,
    datasets: [
      {
        label: "Bookings",
        data: data.monthlyBookings,
        backgroundColor: "#27ae60",
      },
    ],
  };
  const paymentsData = {
    labels: MONTH_LABELS,
    datasets: [
      {
        label: "Payments",
        data: data.monthlyPayments,
        borderColor: "#2ecc71",
        backgroundColor: "rgba(46,204,113,0.18)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { ticks: { beginAtZero: true } },
    },
  };

  return (
    <div className={styles.dashboard}>
      <h1>Admin Dashboard</h1>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.summaryCards}>
        <div className={styles.card}>
          <h3>Total Tours</h3>
          <p>{loading ? "…" : data.totalTours}</p>
        </div>
        <div className={styles.card}>
          <h3>Total Bookings</h3>
          <p>{loading ? "…" : data.totalBookings}</p>
        </div>
        <div className={styles.card}>
          <h3>Payments Received</h3>
          <p>
            {loading
              ? "…"
              : `$${Number(data.paymentsReceived).toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}`}
          </p>
        </div>
        <div className={styles.card}>
          <h3>Upcoming Tours</h3>
          <p>{loading ? "…" : data.upcomingTours}</p>
        </div>
      </div>
      <div className={styles.chartsRow}>
        <div className={styles.chartBox}>
          <h2>Monthly Bookings</h2>
          <div className={styles.chartInner} style={{ minHeight: 260 }}>
            <Bar data={bookingsData} options={chartOptions} />
          </div>
        </div>
        <div className={styles.chartBox}>
          <h2>Monthly Payments</h2>
          <div className={styles.chartInner} style={{ minHeight: 260 }}>
            <Line data={paymentsData} options={chartOptions} />
          </div>
        </div>
      </div>
      <div className={styles.quickLinks}>
        <button onClick={() => navigate("/admin/add-tour")}>
          Add New Tour
        </button>
        <button onClick={() => navigate("/admin/booking-list")}>
          View Bookings
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
