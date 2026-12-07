import { useEffect, useState, type FormEvent } from "react";
import "./Complaints.css";

const API_URL = import.meta.env.VITE_API_URL;

type Complaint = {
  _id: string;
  category: string;
  subject: string;
  description: string;
  status: "pending" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
};

const complaintCategories = [
  { value: "account", label: "Account" },
  { value: "technical", label: "Technical issue" },
  { value: "booking", label: "Booking" },
  { value: "provider_service", label: "Provider service" },
  { value: "safety", label: "Safety" },
  { value: "payment", label: "Payment" },
  { value: "other", label: "Other" },
];

function getStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(date: string) {
  return new Date(date).toLocaleString();
}

export default function Complaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("voltmate_token");

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/complaints/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load complaints.");
      }

      setComplaints(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !category ||
      subject.trim().length < 5 ||
      description.trim().length < 10
    ) {
      setError(
        "Choose a category, enter a subject of at least 5 characters, and provide at least 10 characters in the description."
      );
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          description: description.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit complaint.");
      }

      setSuccess("Your complaint has been submitted successfully.");
      setCategory("");
      setSubject("");
      setDescription("");
      await loadComplaints();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="support-page">
      <div className="support-page-header">
        <div>
          <span className="support-eyebrow">HELP CENTER</span>
          <h1>Complaints & Support</h1>
          <p>
            Having trouble with VoltMate? Submit a complaint and track its
            progress here.
          </p>
        </div>
      </div>

      <div className="support-content-grid">
        <section className="support-card">
          <div className="support-card-heading">
            <h2>Submit a Complaint</h2>
            <p>Tell us about the issue you are experiencing.</p>
          </div>

          <form className="support-form" onSubmit={handleSubmit}>
            <label htmlFor="complaint-category">Category</label>
            <select
              id="complaint-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              <option value="">Select a category</option>
              {complaintCategories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <label htmlFor="complaint-subject">Subject</label>
            <input
              id="complaint-subject"
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Briefly describe your issue"
              minLength={5}
              maxLength={150}
              required
            />

            <label htmlFor="complaint-description">Description</label>
            <textarea
              id="complaint-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Explain the issue in detail..."
              rows={6}
              minLength={10}
              maxLength={3000}
              required
            />
            <small className="support-character-count">
              {description.length}/3000 characters
            </small>

            {error && <div className="support-message error">{error}</div>}
            {success && (
              <div className="support-message success">{success}</div>
            )}

            <button
              className="support-submit-button"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </section>

        <section className="support-card support-history-card">
          <div className="support-card-heading">
            <h2>My Complaints</h2>
            <p>View the status of your submitted complaints.</p>
          </div>

          {loading ? (
            <p className="support-empty-state">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <p className="support-empty-state">
              You have not submitted any complaints yet.
            </p>
          ) : (
            <div className="support-submission-list">
              {complaints.map((complaint) => (
                <article className="support-submission" key={complaint._id}>
                  <div className="support-submission-top">
                    <span className="support-submission-type">
                      {complaint.subject}
                    </span>
                    <span
                      className={`support-status-badge ${complaint.status}`}
                    >
                      {getStatusLabel(complaint.status)}
                    </span>
                  </div>

                  <small className="support-submission-category">
                    {complaintCategories.find(
                      (item) => item.value === complaint.category
                    )?.label || complaint.category}
                  </small>

                  <p className="support-submission-description">
                    {complaint.description}
                  </p>

                  <small className="support-submission-date">
                    Submitted {formatDate(complaint.createdAt)}
                  </small>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}