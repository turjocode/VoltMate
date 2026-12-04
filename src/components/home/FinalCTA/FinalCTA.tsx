import { Link } from "react-router-dom";
import "./FinalCTA.css";

function FinalCTA() {
  return (
    <section className="final-cta" id="final-cta">
      <div className="final-cta-glow"></div>

      <div className="final-cta-content">
        <span className="final-cta-eyebrow">
          YOUR POWER. YOUR COMMUNITY.
        </span>

        <h2>
          Never let a low battery
          <br />
          <span>hold you back.</span>
        </h2>

        <p>
          Whether you need power or have power to share,
          there's a place for you in the VoltMate community.
        </p>

        <div className="final-cta-actions">
          <Link to="/seeker/providers" className="final-cta-primary">Find Charging <span>↗</span></Link>

          <Link to="/seeker/become-provider" className="final-cta-secondary">Become a Provider</Link>
        </div>

        <div className="final-cta-note">
          <span></span>
          Powering connections, together.
        </div>
      </div>
    </section>
  );
}

export default FinalCTA;