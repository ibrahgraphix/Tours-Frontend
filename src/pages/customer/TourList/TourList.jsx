import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../../api/setupaxios";
import styles from "./tourlist.module.css";

/**
 * Vite env usage: import.meta.env.VITE_*
 * Fallback values use your project host you provided.
 */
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

  // Already absolute (signed/public)
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Otherwise treat as a stored filename: use the public object base
  // encodeURIComponent to handle spaces/special chars in filename
  return SUPABASE_PUBLIC_BASE + encodeURIComponent(trimmed);
}

const TourList = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTours = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get("/api/tours");
        let data = res?.data;
        let arr = [];
        if (Array.isArray(data)) arr = data;
        else if (data === null || typeof data === "undefined") arr = [];
        else if (Array.isArray(data.tours)) arr = data.tours;
        else if (Array.isArray(data.data)) arr = data.data;
        else if (Array.isArray(data.result)) arr = data.result;
        else {
          const possible = data.tours ?? data.data?.tours ?? data.data ?? null;
          arr = Array.isArray(possible) ? possible : [];
        }
        setTours(arr);
      } catch (err) {
        console.error("Failed to fetch tours:", err);
        setError("Failed to load tours");
        setTours([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTours();
  }, []);

  const handleBookNow = (tour) => {
    localStorage.setItem("selectedTour", JSON.stringify(tour));
    navigate("/book");
  };

  if (loading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.content}>
          <div className={styles.loading}>Loading tours…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.content}>
          <div className={styles.error}>{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.content}>
        {tours.length === 0 ? (
          <p className={styles.empty}>No tours available at the moment.</p>
        ) : (
          <div className={styles.tourList}>
            {tours.map((tour) => (
              <div className={styles.card} key={tour.id}>
                {tour.image_url && (
                  <img
                    src={buildImageUrl(tour.image_url)}
                    alt={tour.name}
                    className={styles.image}
                    onError={(e) => {
                      console.warn("Image failed to load:", tour.image_url);
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
                <div className={styles.info}>
                  <h2 className={styles.title}>{tour.name}</h2>

                  {/* Inline style overrides CSS truncation and preserves newlines.
                      - whiteSpace: "pre-wrap" preserves line breaks and wraps long text
                      - overflow: "visible" ensures content isn't clipped
                      - textOverflow: "unset" prevents ellipsis from being applied
                  */}
                  <p
                    className={styles.description}
                    style={{
                      whiteSpace: "pre-wrap",
                      overflow: "visible",
                      textOverflow: "unset",
                      display: "block",
                    }}
                  >
                    {tour.description}
                  </p>

                  <div className={styles.meta}>
                    <p className={styles.date}>
                      📅{" "}
                      {tour.date
                        ? new Date(tour.date).toLocaleDateString()
                        : "-"}{" "}
                      {tour.date
                        ? new Date(tour.date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </p>
                    <p className={styles.price}>💲 {tour.price}</p>
                  </div>

                  <button
                    className={styles.bookBtn}
                    onClick={() => handleBookNow(tour)}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TourList;
