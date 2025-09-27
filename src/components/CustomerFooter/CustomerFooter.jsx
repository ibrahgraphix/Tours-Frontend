import React from "react";
import styles from "./customerfooter.module.css";

const CustomerFooter = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.copy}>
          &copy; {new Date().getFullYear()} ToursConnect.
        </p>
        <div className={styles.links}>
          <a href="/contact">Contact</a>
          <a href="/tours">Tours</a>
          <a href="/bookings">My Bookings</a>
        </div>
      </div>
    </footer>
  );
};

export default CustomerFooter;
