import { Link } from "react-router-dom";
import "./Contact.css";

function Contact() {
  return (
    <main className="contact-page">
      <header className="contact-header">
        <Link to="/" className="contact-logo">
          Volt<span>Mate</span>.
        </Link>

        <Link to="/" className="contact-home-link">
          ← Back to Home
        </Link>
      </header>

      <section className="contact-content">
        <span className="contact-eyebrow">GET IN TOUCH</span>

        <h1>
          Let's stay
          <span> connected.</span>
        </h1>

        <p className="contact-description">
          Have a question, suggestion, or feedback about VoltMate?
          We'd be happy to hear from you.
        </p>

        <div className="contact-card">
          <div className="contact-icon">
            <i className="fa-solid fa-envelope"></i>
          </div>

          <div>
            <span className="contact-label">EMAIL US</span>
            <a href="mailto:turjo201690@gmail.com">
              turjo201690@gmail.com
            </a>
          </div>
        </div>

        <Link to="/" className="contact-back-button">
          Explore VoltMate <span>↗</span>
        </Link>
      </section>

      <footer className="contact-footer">
        © {new Date().getFullYear()} VoltMate. All rights reserved.
      </footer>
    </main>
  );
}

export default Contact;