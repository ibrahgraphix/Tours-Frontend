import React, { useState } from "react";
import styles from "./contactpage.module.css";
import { FaInstagram, FaEnvelope } from "react-icons/fa";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: send formData to backend
    setSubmitted(true);
  };

  return (
    <div className={styles.contactContainer}>
      <h1 className={styles.title}>System Problems Contact</h1>

      <div className={styles.wrapper}>
        <div className={styles.formSection}>
          {!submitted ? (
            <form onSubmit={handleSubmit} className={styles.contactForm}>
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>

              <button type="submit" className={styles.sendBtn}>
                Send Message
              </button>
            </form>
          ) : (
            <div className={styles.thankYou}>
              <h2>🎉 Thank You!</h2>
              <p>We’ve received your message and will get back to you soon.</p>
            </div>
          )}
        </div>

        <aside
          className={styles.infoSection}
          aria-label="Company contact information"
        >
          <h3>Our Office</h3>
          <p>📍 Arusha, Tanzania</p>
          <p>📞 +255 626 178 632</p>
          <p>
            <FaEnvelope className={styles.inlineIcon} />{" "}
            <a
              href="mailto:tanzaniaappssolutions@gmail.com"
              className={styles.link}
            >
              tanzaniaappssolutions@gmail.com
            </a>
          </p>

          <h4>Follow Us</h4>
          <div className={styles.socials}>
            <a
              href="https://instagram.com/tanzania_apps_solutions"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className={styles.socialLink}
            >
              <FaInstagram className={styles.socialIcon} />
              <span className={styles.socialText}>Instagram</span>
            </a>

            <a
              href="mailto:tanzaniaappssolutions@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Email"
              className={styles.socialLink}
            >
              <FaEnvelope className={styles.socialIcon} />
              <span className={styles.socialText}>Email</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ContactPage;
