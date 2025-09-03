// src/pages/customer/LandingPage/LandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LandingPage.module.css";

// images (reuse the assets you already have)
import bannerImage from "../../../assets/banner.jpg";
import serengetiImage from "../../../assets/serengeti.jpg";
import kilimanjaroImage from "../../../assets/kilimanjaro.jpg";
import zanzibarImage from "../../../assets/zanzibar.jpg";

const FEATURED_TOURS = [
  {
    id: 101,
    name: "Serengeti National Park",
    description:
      "Witness the Great Migration and the iconic wildlife of Africa.",
    image_url: serengetiImage,
    company_id: 1,
  },
  {
    id: 102,
    name: "Mount Kilimanjaro Trek",
    description:
      "A once-in-a-lifetime climb with expert guides and stunning views.",
    image_url: kilimanjaroImage,
    company_id: 1,
  },
  {
    id: 103,
    name: "Zanzibar Beach Escape",
    description: "Relax on white sand beaches, spice tours and sunset cruises.",
    image_url: zanzibarImage,
    company_id: 2,
  },
];

const CATEGORIES = [
  { id: "adventure", label: "Adventure" },
  { id: "beach", label: "Beach" },
  { id: "wildlife", label: "Wildlife" },
  { id: "culture", label: "Culture" },
];

export default function LandingPage() {
  const navigate = useNavigate();

  const toLoginForBooking = (tour) => {
    // navigate to login and pass desired redirect + selected tour
    navigate("/login", { state: { from: "/book", selectedTour: tour } });
  };

  const goToSignup = () => navigate("/signup");
  const goToStaticTours = () => navigate("/tour"); // <- static showcase tours page

  return (
    <div className={styles.page}>
      {/* top header */}
      <header className={styles.header}>
        <div className={styles.brand} onClick={() => navigate("/")}>
          <div className={styles.logoText}>TourConnect</div>
        </div>

        <nav className={styles.nav}>
          {/* now points to /tour (static showcase) */}
          <button className={styles.navLink} onClick={goToStaticTours}>
            Tours
          </button>
          {/* login goes to /login */}
          <button
            className={styles.loginBtn}
            onClick={() => navigate("/login")}
          >
            Login
          </button>
          <button className={styles.signupBtn} onClick={goToSignup}>
            Sign up
          </button>
        </nav>
      </header>

      {/* hero */}
      <section
        className={styles.hero}
        style={{ backgroundImage: `url(${bannerImage})` }}
      >
        <div className={styles.heroInner}>
          <h1 className={styles.heroTitle}>
            Discover Tanzania — Wild, Warm, Wonderful
          </h1>
          <p className={styles.heroSubtitle}>
            Hand-crafted tours, local guides, and unforgettable experiences —
            start exploring today.
          </p>
          <div className={styles.heroActions}>
            {/* Browse All Tours now goes to /tour */}
            <button className={styles.primary} onClick={goToStaticTours}>
              Browse All Tours
            </button>
            <button className={styles.ghost} onClick={goToSignup}>
              Create Account
            </button>
          </div>
        </div>
      </section>

      {/* quick highlights */}
      <section className={styles.highlights}>
        <div className={styles.highlightCard}>
          <h3>Local Guides</h3>
          <p>
            Experienced local guides who know the land and stories behind it.
          </p>
        </div>
        <div className={styles.highlightCard}>
          <h3>Secure Payments</h3>
          <p>Safe and convenient payment options. Book with confidence.</p>
        </div>
        <div className={styles.highlightCard}>
          <h3>Custom Packages</h3>
          <p>Adjustable itineraries to fit your pace and budget.</p>
        </div>
      </section>

      {/* categories */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Explore by Category</h2>
        <div className={styles.categories}>
          {CATEGORIES.map((c) => (
            <div className={styles.category} key={c.id}>
              <div className={styles.catLabel}>{c.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* featured tours */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Featured Tours</h2>
          {/* View all now goes to /tour */}
          <button className={styles.viewAllBtn} onClick={goToStaticTours}>
            View all
          </button>
        </div>

        <div className={styles.tourGrid}>
          {FEATURED_TOURS.map((tour) => (
            <article className={styles.tourCard} key={tour.id}>
              <img
                className={styles.tourImg}
                src={tour.image_url}
                alt={tour.name}
              />
              <div className={styles.tourBody}>
                <h3 className={styles.tourTitle}>{tour.name}</h3>
                <p className={styles.tourDesc}>{tour.description}</p>

                <div className={styles.tourActions}></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* testimonials */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What Travelers Say</h2>
        <div className={styles.testimonials}>
          <blockquote className={styles.testimonial}>
            "Amazing experience — the guides were brilliant and the wildlife was
            unreal."
            <cite></cite>
          </blockquote>
          <blockquote className={styles.testimonial}>
            "Kilimanjaro was tough but worth it. Best organized climb I've
            seen."
            <cite></cite>
          </blockquote>
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        <div className={styles.faq}>
          <details>
            <summary>Do I need prior experience to climb Kilimanjaro?</summary>
            <p>
              Basic fitness is recommended; our guides provide step-by-step
              support and acclimatization tips.
            </p>
          </details>
          <details>
            <summary>What payment methods do you accept?</summary>
            <p>
              We accept major cards and bank transfers. All payments are
              processed securely.
            </p>
          </details>
        </div>
      </section>
      <footer className={styles.footer}>
        <div>© {new Date().getFullYear()} TourConnect</div>
      </footer>
    </div>
  );
}
