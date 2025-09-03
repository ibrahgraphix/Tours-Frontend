import React, { useState } from "react";
import styles from "./contactpage.module.css";
import { FaInstagram, FaEnvelope, FaLinkedin } from "react-icons/fa";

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
    // TODO: send formData to your backend or email service
    setSubmitted(true); // Simulate success for now
  };

  return (
    <div className={styles.contactContainer}>
      <h1 className={styles.title}>System Problems Contact</h1>

      <div className={styles.wrapper}>
        {/* Contact Form */}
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

        {/* Company Info */}
        <aside
          className={styles.infoSection}
          aria-label="Company contact information"
        >
          <h3>Our Office</h3>
          <p>📍 Arusha, Tanzania</p>
          <p>📞 +255 626 178 632</p>
          <p>
            <FaEnvelope className={styles.inlineIcon} />{" "}
            <a href="mailto:ishelukindo4@gmail.com" className={styles.link}>
              ishelukindo4@gmail.com
            </a>
          </p>

          <h4>Follow Us</h4>
          <div className={styles.socials}>
            <a
              href="https://instagram.com/ibrahshelukindo"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className={styles.socialLink}
            >
              <FaInstagram className={styles.socialIcon} />
              <span className={styles.socialText}>Instagram</span>
            </a>

            <a
              href="mailto:ishelukindo4@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Email"
              className={styles.socialLink}
            >
              <FaEnvelope className={styles.socialIcon} />
              <span className={styles.socialText}>Email</span>
            </a>

            <a
              href="https://www.linkedin.com/in/ibrahim-shelukindo-a8a496225/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className={styles.socialLink}
            >
              <FaLinkedin className={styles.socialIcon} />
              <span className={styles.socialText}>LinkedIn</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ContactPage;
