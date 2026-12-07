import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-main">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              Volt<span>Mate</span>
              <span className="footer-logo-dot">.</span>
            </Link>

            <p>
              Power when you need it. Wherever you are.
              Connecting people through a smarter way to share power.
            </p>

            <div className="footer-status">
              <span></span>
              Powering connections, together.
            </div>
          </div>

          {/* Explore */}
          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#home">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#for-seekers">For Seekers</a>
            <a href="#for-providers">For Providers</a>
            <a href="#safety">Safety & Trust</a>
          </div>

          {/* Get Started */}
          <div className="footer-column">
            <h3>Get Started</h3>
            <Link to="/seeker/providers">Find Charging</Link>
            <Link to="/seeker/become-provider">Become a Provider</Link>
            <Link to="/login">Log In</Link>
            <Link to="/signup">Create Account</Link>
          </div>

          {/* Platform */}
          <div className="footer-column">
            <h3>VoltMate</h3>
            <a href="#why-voltmate">Why VoltMate</a>
            <a href="#safety">Our Commitment</a>
            <Link to="/contact">Contact</Link>
            <Link to="/terms-and-conditions">Terms & Conditions</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} VoltMate. All rights reserved.
          </p>

          <p className="footer-bottom-tagline">
            Built around community. Powered by connection.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;