import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./tours.module.css"; // new module specific to this page

// images (reuse your assets)
import serengetiImage from "../../../assets/serengeti.jpg";
import kilimanjaroImage from "../../../assets/kilimanjaro.jpg";
import zanzibarImage from "../../../assets/zanzibar.jpg";
import bannerImage from "../../../assets/banner.jpg";
import beachImage from "../../../assets/beach.jpg";
import birdImage from "../../../assets/bird.jpg";
import coralImage from "../../../assets/coral.jpg";
import islandImage from "../../../assets/island.jpg";
import kenyaImage from "../../../assets/kenya.jpg";
import ngoroImage from "../../../assets/ngoro.jpg";
import nightImage from "../../../assets/night.jpg";
import rockImage from "../../../assets/rock.jpg";
import stoneImage from "../../../assets/stonetown.jpg";
import sunImage from "../../../assets/sun.jpg";
import villageImage from "../../../assets/village.jpg";
import waterfallImage from "../../../assets/waterfall.jpg";

const ALL_TOURS = [
  {
    id: 201,
    name: "Serengeti Safari Intro",
    desc: "A half-day wildlife drive across classic Serengeti plains. See grazing herds, curious zebras and, if luck favors you, a stalking predator. Perfect for photographers and first-time safari visitors wanting a high-impact, short excursion.",
    category: "Wildlife",
    image: serengetiImage,
  },
  {
    id: 202,
    name: "Kilimanjaro Base Camp Walk",
    desc: "A gentle multi-day trek around Kilimanjaro’s lower slopes with dramatic vistas and changing vegetation zones. Learn about mountain culture and enjoy crisp, panoramic views without technical climbing requirements.",
    category: "Adventure",
    image: kilimanjaroImage,
  },
  {
    id: 203,
    name: "Zanzibar Spice Tour",
    desc: "Walk through fragrant spice plantations, meet smallholder farmers and taste fresh seasonal fruits. This cultural half-day trip explains how spices shaped Stone Town’s history and cuisine.",
    category: "Culture",
    image: zanzibarImage,
  },
  {
    id: 204,
    name: "Coastal Beach Relax",
    desc: "Sink into white-sand beaches and turquoise waters for a slow, restorative escape. Snorkel, enjoy fresh seafood and watch traditional dhows at sunset — ideal for couples or families seeking calm seaside days.",
    category: "Beach",
    image: beachImage,
  },
  {
    id: 205,
    name: "Ngorongoro Crater Visit",
    desc: "Descend into one of the world’s most concentrated wildlife arenas — the Ngorongoro Crater. Full-day game drives with picnic lunches and panoramic overlooks make this a high-value wildlife day trip.",
    category: "Wildlife",
    image: ngoroImage,
  },
  {
    id: 206,
    name: "Mount Kenya Day Hike",
    desc: "A scenic day trek through highland forest and moorland with dramatic viewpoints. Great for hikers who want mountain scenery without multi-day logistics.",
    category: "Adventure",
    image: kenyaImage,
  },
  {
    id: 207,
    name: "Stone Town Cultural Walk",
    desc: "Explore narrow lanes, historic houses and lively markets while learning about Stone Town’s layered past. Finish at a local café with coffee or spiced tea.",
    category: "Culture",
    image: stoneImage,
  },
  {
    id: 208,
    name: "Island Hopping Cruise",
    desc: "A comfortable day cruise visiting nearby islands for beach stops, snorkeling and seaside picnics. Family-friendly and easygoing with scenic boattime.",
    category: "Beach",
    image: islandImage,
  },
  {
    id: 209,
    name: "Birdwatching Expedition",
    desc: "Early-morning guided birding through varied habitats; great for serious and casual birders alike. Expect photo-ready species and patient guide support.",
    category: "Wildlife",
    image: birdImage,
  },
  {
    id: 210,
    name: "Sunrise Safari Drive",
    desc: "Catch the plains at first light — animals are active and light is perfect for photography. Includes early breakfast and warm drinks to start the day right.",
    category: "Wildlife",
    image: sunImage,
  },
  {
    id: 211,
    name: "Village Homestay Experience",
    desc: "An authentic overnight with a local family: shared meals, crafts and storytelling. Direct cultural exchange that supports local hosts and provides real insight into daily life.",
    category: "Culture",
    image: villageImage,
  },
  {
    id: 212,
    name: "Rock Climbing Basics",
    desc: "Beginner-friendly climbing instruction on safe routes with experienced instructors. Learn belaying, basic movement and safety — plus great cliffside views.",
    category: "Adventure",
    image: rockImage,
  },
  {
    id: 213,
    name: "Coral Reef Snorkel",
    desc: "Short boat rides to lively coral gardens; guided snorkel sessions with brief safety training. Swim among colorful reef life for a refreshing half-day escape.",
    category: "Beach",
    image: coralImage,
  },
  {
    id: 214,
    name: "Night Safari Experience",
    desc: "A guided nocturnal drive to spot elusive night animals — leopards, civets and owls. Guides use light carefully to reveal wildlife while minimizing disturbance.",
    category: "Wildlife",
    image: nightImage,
  },
  {
    id: 215,
    name: "Cave & Waterfall Walk",
    desc: "Gentle hikes to secret caves and cooling waterfalls tucked into limestone valleys — perfect for a day of exploration and a swim in natural pools.",
    category: "Adventure",
    image: waterfallImage,
  },
];

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "adventure", label: "Adventure" },
  { id: "beach", label: "Beach" },
  { id: "wildlife", label: "Wildlife" },
  { id: "culture", label: "Culture" },
];

export default function Tours() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const goToLoginForBooking = () => {
    navigate("/login", { state: { from: "/book" } });
  };

  const goToHome = () => navigate("/");

  // memoize visible tours for performance
  const visibleTours = useMemo(() => {
    if (!selectedCategory || selectedCategory === "all") return ALL_TOURS;
    return ALL_TOURS.filter(
      (t) => t.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [selectedCategory]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand} onClick={goToHome}>
          <div className={styles.logoText}>TourConnect</div>
        </div>
        <nav className={styles.nav}>
          <button className={styles.navLink} onClick={goToHome}>
            Home
          </button>
          <button
            className={styles.loginBtn}
            onClick={() => navigate("/login")}
          >
            Login
          </button>
          <button
            className={styles.signupBtn}
            onClick={() => navigate("/signup")}
          >
            Sign up
          </button>
        </nav>
      </header>

      <main className={styles.content}>
        {/* categories */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Explore by Category</h2>
          <div className={styles.categories}>
            {CATEGORIES.map((c) => {
              const isActive = selectedCategory === c.id;
              return (
                <button
                  key={c.id}
                  className={`${styles.category} ${
                    isActive ? styles.active : ""
                  }`}
                  onClick={() => setSelectedCategory(c.id)}
                  aria-pressed={isActive}
                >
                  <span className={styles.catLabel}>{c.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className={styles.toursSection}>
          <div className={styles.container}>
            {visibleTours.map((t, i) => {
              const isReversed = i % 2 === 1;
              return (
                <article
                  className={`${styles.tourCard} ${
                    isReversed ? styles.reversed : ""
                  }`}
                  key={t.id}
                >
                  <div className={styles.imageWrap}>
                    <img src={t.image} alt={t.name} className={styles.image} />
                  </div>

                  <div className={styles.contentWrap}>
                    <div className={styles.meta}>
                      <span className={styles.badge}>{t.category}</span>
                      <h2 className={styles.title}>{t.name}</h2>
                    </div>
                    <p className={styles.description}>{t.desc}</p>
                    {/* small "learn more" or placeholder link — no book button on cards */}
                    <div className={styles.cardFooter}>
                      <button
                        className={styles.detailsBtn}
                        onClick={() => {
                          // simple behaviour: scroll to bottom CTA where booking happens
                          document
                            .querySelector(`[data-bottom-cta]`)
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            });
                        }}
                        aria-label={`Learn more about ${t.name}`}
                      >
                        Read more
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* bottom CTA + contact area */}
          <div className={styles.bottomArea} data-bottom-cta>
            <div className={styles.cta}>
              <h2>Found a tour you like?</h2>
              <p>
                Click below to login and secure your spot — booking is quick and
                safe. After login you'll continue to the booking form.
              </p>
              <button className={styles.ctaBtn} onClick={goToLoginForBooking}>
                Book Tour
              </button>
            </div>

            <aside className={styles.contactCard}>
              <h3>Contact & Support</h3>
              <p>
                Email:{" "}
                <a href="mailto:info@tanzaniatours.example">
                  ishelukindo4@gmail.com
                </a>
                <br />
                Phone: +255 626 178 632
              </p>
              <p className={styles.small}>
                Want us to call you? Sign up and we'll be happy to assist.
              </p>
            </aside>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div>© {new Date().getFullYear()} TourConnect</div>
      </footer>
    </div>
  );
}
