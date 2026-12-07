import { Link } from "react-router-dom";
import "./Terms.css";

function Terms() {
  return (
    <div className="terms-page">
      <div className="terms-container">
        <Link to="/" className="terms-back-link">
          ← Back to Home
        </Link>

        <h1>Terms & Conditions</h1>
        <p className="terms-updated">Last updated: December 7, 2026</p>

        <p className="terms-intro">
          Welcome to VoltMate. By creating an account or using our platform,
          you agree to these Terms & Conditions. Please read them carefully
          before using our services.
        </p>

        <section>
          <h2>1. About VoltMate</h2>
          <p>
            VoltMate is a peer-to-peer charging platform that connects people
            who need to charge their electronic devices with nearby individuals
            who offer charging services. VoltMate facilitates connections and
            bookings between users.
          </p>
        </section>

        <section>
          <h2>2. Account Registration</h2>
          <ul>
            <li>You must provide accurate and complete registration information.</li>
            <li>You are responsible for maintaining the security of your account.</li>
            <li>You must not impersonate another person or create fraudulent accounts.</li>
            <li>You are responsible for activities conducted through your account.</li>
            <li>You must be legally capable of entering into these terms.</li>
          </ul>
        </section>

        <section>
          <h2>3. Power Seeker Responsibilities</h2>
          <ul>
            <li>Provide accurate booking information.</li>
            <li>Communicate respectfully with Power Providers.</li>
            <li>Arrive at the agreed location and time for accepted bookings.</li>
            <li>Use charging services responsibly and follow reasonable safety instructions.</li>
            <li>Report suspicious, unsafe, or inappropriate behavior through the platform.</li>
          </ul>
        </section>

        <section>
          <h2>4. Power Provider Responsibilities</h2>
          <ul>
            <li>Provide accurate location and charging port information.</li>
            <li>Ensure listed charging equipment is functional and reasonably safe.</li>
            <li>Keep availability and pricing information accurate.</li>
            <li>Honor accepted bookings or communicate necessary changes promptly.</li>
            <li>Maintain respectful and professional interactions with seekers.</li>
            <li>Complete the provider verification process when required.</li>
          </ul>
        </section>

        <section>
          <h2>5. Bookings and Cancellations</h2>
          <p>
            Booking requests are subject to provider acceptance. A booking is
            not confirmed until the provider accepts it. Users should review
            booking details before submitting requests.
          </p>
          <p>
            Users must follow the platform's available cancellation procedures.
            Repeated misuse of booking or cancellation features may result in
            account restrictions.
          </p>
        </section>

        <section>
          <h2>6. Payments</h2>
          <p>
            VoltMate may display booking prices and payment-related information.
            Any payment simulation available on the platform is for demonstration
            and record-keeping purposes only. It does not process real financial
            transactions or transfer money between users.
          </p>
          <p>
            Users should not interpret a simulated payment confirmation as proof
            that an actual payment has been made.
          </p>
        </section>

        <section>
          <h2>7. Safety and Prohibited Activities</h2>
          <p>Users must not:</p>
          <ul>
            <li>Use VoltMate for fraudulent, illegal, or harmful activities.</li>
            <li>Harass, threaten, discriminate against, or exploit other users.</li>
            <li>Provide false identities, locations, or service information.</li>
            <li>Attempt to damage devices or charging equipment.</li>
            <li>Misuse personal information obtained through the platform.</li>
            <li>Attempt to bypass platform security or access unauthorized features.</li>
          </ul>
        </section>

        <section>
          <h2>8. Reports and Complaints</h2>
          <p>
            Users may submit reports about other users or bookings and complaints
            about platform-related issues. VoltMate administrators may review
            submissions and take appropriate action, including warnings,
            restrictions, or account suspension.
          </p>
        </section>

        <section>
          <h2>9. Provider Verification</h2>
          <p>
            Provider accounts may require administrator verification before
            their services become available to seekers. Verification does not
            guarantee the conduct, reliability, or safety of a provider in every
            interaction.
          </p>
        </section>

        <section>
          <h2>10. Platform Limitations</h2>
          <p>
            VoltMate acts as a platform connecting seekers and providers. Users
            are responsible for exercising judgment when arranging and
            participating in charging sessions. VoltMate does not guarantee
            uninterrupted availability, successful bookings, or the condition
            of devices and equipment.
          </p>
        </section>

        <section>
          <h2>11. Account Suspension and Termination</h2>
          <p>
            VoltMate may restrict, suspend, or terminate accounts that violate
            these terms, misuse the platform, or create safety or security
            concerns.
          </p>
        </section>

        <section>
          <h2>12. Changes to These Terms</h2>
          <p>
            VoltMate may update these Terms & Conditions as the platform
            develops. Continued use of the platform after updated terms are
            published constitutes acceptance of the revised terms where
            applicable.
          </p>
        </section>

        <section>
          <h2>13. Contact</h2>
          <p>
            For questions or concerns about these terms, contact us at{" "}
            <a href="mailto:turjo201690@gmail.com">
              turjo201690@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}

export default Terms;