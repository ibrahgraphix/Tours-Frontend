// src/pages/admin/CalendarView.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Calendar } from "react-big-calendar";
import {
  format,
  parse,
  startOfWeek,
  parseISO,
  getDay,
  isValid,
  addDays,
  startOfDay,
} from "date-fns";
import enUS from "date-fns/locale/en-US";
import { dateFnsLocalizer } from "react-big-calendar";
// use centralized axios instance so baseURL/env handling works for dev & prod
import api from "../../../api/setupaxios";
import "react-big-calendar/lib/css/react-big-calendar.css";
import styles from "./calendarview.module.css";

// Localizer setup
const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1 }),
  getDay,
  locales,
});

const isoToDateSafe = (isoStr) => {
  if (!isoStr) return null;
  try {
    const d = parseISO(isoStr);
    return isValid(d) ? d : null;
  } catch {
    return null;
  }
};

const toKey = (date) => {
  try {
    return format(date, "yyyy-MM-dd");
  } catch {
    return "";
  }
};

// Custom DateHeader with badge and tooltip
const DateHeader = ({ label, date, tourMap }) => {
  const key = toKey(date);
  const list = tourMap[key] || [];
  const count = list.length;
  const tooltip = list.length > 0 ? list.join("\n") : "";

  return (
    <div className={styles.dateHeader} title={tooltip}>
      <div className={styles.dateLabel}>{label}</div>
      {count > 0 && <span className={styles.badge}>{count}</span>}
    </div>
  );
};

// Fixed Custom Toolbar
const CustomToolbar = ({ label, onNavigate, onView, view }) => (
  <div className={styles.customToolbar}>
    <div className={styles.leftGroup}>
      <button className={styles.navBtn} onClick={() => onNavigate("TODAY")}>
        Today
      </button>
      <button className={styles.navBtn} onClick={() => onNavigate("PREV")}>
        Back
      </button>
      <button className={styles.navBtn} onClick={() => onNavigate("NEXT")}>
        Next
      </button>
    </div>

    <div className={styles.centerLabel}>{label}</div>

    <div className={styles.rightGroup}>
      <button
        className={`${styles.navBtn} ${
          view === "month" ? styles.activeViewBtn : ""
        }`}
        onClick={() => onView("month")}
      >
        Month
      </button>
      <button
        className={`${styles.navBtn} ${
          view === "week" ? styles.activeViewBtn : ""
        }`}
        onClick={() => onView("week")}
      >
        Week
      </button>
      <button
        className={`${styles.navBtn} ${
          view === "day" ? styles.activeViewBtn : ""
        }`}
        onClick={() => onView("day")}
      >
        Day
      </button>
    </div>
  </div>
);

// Build auth headers from various possible storage keys
const authHeaders = () => {
  const headers = {};

  // common token locations
  const candidates = [
    localStorage.getItem("access_token"),
    localStorage.getItem("accessToken"),
    localStorage.getItem("token"),
    localStorage.getItem("authToken"),
  ];

  const token = candidates.find((t) => t && t !== "undefined" && t !== "null");

  if (token) headers["Authorization"] = `Bearer ${token}`;

  // user email
  const userEmail = localStorage.getItem("userEmail");
  if (userEmail) headers["X-User-Email"] = userEmail;

  // also check stored "user" object for token/email/company info
  const userRaw = localStorage.getItem("user");
  if (userRaw) {
    try {
      const user = JSON.parse(userRaw);
      if (!token) {
        const t =
          user?.access_token ||
          user?.accessToken ||
          user?.token ||
          user?.jwt ||
          user?.authToken ||
          user?.tokenValue;
        if (t) headers["Authorization"] = `Bearer ${t}`;
      }
      if (!headers["X-User-Email"] && user?.email)
        headers["X-User-Email"] = user.email;
      if (!headers["X-Company-Id"] && (user?.company_id || user?.companyId))
        headers["X-Company-Id"] = String(user.company_id ?? user.companyId);
    } catch (e) {
      // ignore parse error
    }
  }

  return headers;
};

const CalendarView = () => {
  const [events, setEvents] = useState([]);
  const [tourMap, setTourMap] = useState({});
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState("month");

  useEffect(() => {
    const savedView = localStorage.getItem("calendarView");
    if (savedView && ["month", "week", "day"].includes(savedView)) {
      setView(savedView);
    }

    const savedDate = localStorage.getItem("calendarDate");
    if (savedDate) {
      const parsedDate = parseISO(savedDate);
      if (isValid(parsedDate)) {
        setDate(parsedDate);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("calendarView", view);
  }, [view]);

  useEffect(() => {
    localStorage.setItem("calendarDate", date.toISOString());
  }, [date]);

  const handleNavigate = useCallback((newDate) => setDate(newDate), []);
  const handleViewChange = useCallback((newView) => setView(newView), []);

  useEffect(() => {
    const fetchTours = async () => {
      try {
        const headers = authHeaders();
        // use centralized api instance - this respects VITE_API_URL or local fallback
        const res = await api.get("/api/admin/my-tours", { headers });

        // handle wrapped response shapes (res.data or res.data.data)
        const raw = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
          ? res.data.data
          : res.data?.data ?? res.data;

        console.debug(
          "[Calendar] fetched tours count:",
          Array.isArray(raw) ? raw.length : "not-array",
          raw
        );

        if (!Array.isArray(raw)) {
          console.warn("[Calendar] Unexpected tours payload:", res.data);
          return;
        }

        const tours = raw;
        const tMap = {};
        const tourEvents = [];

        for (const t of tours) {
          // parse date (accept multiple keys)
          const rawDate =
            t.date ??
            t.Date ??
            t.datetime ??
            t.date_time ??
            t.start_date ??
            t.startDate;
          const parsed = isoToDateSafe(rawDate);
          if (!parsed) continue;

          // normalize to day start (avoid timezone skew)
          const start = startOfDay(parsed);
          const end = addDays(start, 1); // exclusive end for allDay events

          const key = toKey(start);
          if (!tMap[key]) tMap[key] = [];
          tMap[key].push(t.name ?? `Tour ${t.id}`);

          tourEvents.push({
            id: `tour-${t.id}`,
            title: t.name ?? "Tour",
            start,
            end,
            allDay: true,
            resource: t,
          });
        }

        setTourMap(tMap);
        setEvents(tourEvents);
      } catch (err) {
        // helpful debug output
        console.error(
          "[Calendar] Error loading tours:",
          err?.response?.status ?? err,
          err?.response?.data ?? err
        );
      }
    };

    fetchTours();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  const tourSet = useMemo(() => new Set(Object.keys(tourMap)), [tourMap]);

  const dayPropGetter = (date) => {
    const key = toKey(date);
    if (tourSet.has(key)) {
      return {
        style: { backgroundColor: "rgba(78, 137, 255, 0.12)" },
        className: styles.tourDay,
      };
    }
    return {};
  };

  const handleSelectEvent = (event) => {
    // optional: show tour details, open page, etc.
    return;
  };

  const components = {
    toolbar: CustomToolbar,
    month: {
      dateHeader: (props) => <DateHeader {...props} tourMap={tourMap} />,
    },
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Tour Calendar</h2>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span
            className={styles.legendSwatch}
            style={{ background: "rgba(78,137,255,0.4)" }}
          />
          <span>Tour dates</span>
        </div>
      </div>

      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        views={["month", "week", "day"]}
        date={date}
        view={view}
        onNavigate={handleNavigate}
        onView={handleViewChange}
        style={{ height: 600, marginTop: "20px" }}
        onSelectEvent={handleSelectEvent}
        popup={false}
        dayPropGetter={dayPropGetter}
        components={components}
      />
    </div>
  );
};

export default CalendarView;
