import React, { useCallback, useEffect, useState } from "react";
import API from "../api";

const statusOptions = ["open", "in_progress", "resolved", "closed"];

function Support() {
  const token = localStorage.getItem("token");
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState("");
  const [statusUpdating, setStatusUpdating] = useState({});

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    let isMounted = true;
    const fetchUser = async () => {
      try {
        const res = await API.get("/auth/me");
        if (!isMounted) return;
        const userData = res.data.user || {};
        const normalized = { ...userData, id: userData.id || userData._id };
        setUser(normalized);
        setForm((prev) => ({
          ...prev,
          name: normalized.name || prev.name,
          email: normalized.email || prev.email,
        }));
      } catch (err) {
        if (isMounted) setUser(null);
      }
    };

    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const loadTickets = useCallback(async () => {
    if (!user || user.role !== "admin") {
      setTickets([]);
      return;
    }

    setTicketsLoading(true);
    setTicketsError("");
    try {
      const res = await API.get("/support");
      setTickets(res.data.tickets || []);
    } catch (err) {
      setTicketsError(err.response?.data?.message || "Failed to load support tickets");
    } finally {
      setTicketsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFeedback("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback("");
    setError("");

    try {
      await API.post("/support", form);
      setFeedback("Thanks for reaching out. We will respond soon.");
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
      });
      if (user?.role === "admin") {
        await loadTickets();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send support request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (ticketId, status) => {
    setStatusUpdating((prev) => ({ ...prev, [ticketId]: true }));
    setTicketsError("");
    try {
      await API.put(`/support/${ticketId}/status`, { status });
      await loadTickets();
    } catch (err) {
      setTicketsError(err.response?.data?.message || "Failed to update ticket");
    } finally {
      setStatusUpdating((prev) => ({ ...prev, [ticketId]: false }));
    }
  };

  return (
    <div className="support-container">
      <div className="support-wrapper">
        <section className="support-form-section">
          <h2 className="page-heading">Customer Support</h2>
          <p className="muted-text">
            Need help with an order or have a question about our store? Send us a message and our
            team will follow up by email.
          </p>

          {feedback && <p className="form-message success">{feedback}</p>}
          {error && <p className="form-message error">{error}</p>}

          <form className="support-form" onSubmit={handleSubmit}>
            <div className="support-row">
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Your name"
                  required
                  disabled={submitting && !!user?.name}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={submitting && !!user?.email}
                />
              </label>
            </div>

            <label>
              Subject
              <input
                value={form.subject}
                onChange={(e) => handleInputChange("subject", e.target.value)}
                placeholder="How can we help?"
                required
                maxLength={160}
              />
            </label>

            <label>
              Message
              <textarea
                value={form.message}
                onChange={(e) => handleInputChange("message", e.target.value)}
                placeholder="Share details about your request"
                rows={5}
                required
                maxLength={2000}
              />
            </label>

            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? "Sending..." : "Send message"}
            </button>
          </form>
        </section>

        {user?.role === "admin" && (
          <section className="support-admin-section">
            <h3>Support Inbox</h3>
            <p className="muted-text">
              View customer requests and update their status as you work through them.
            </p>

            {ticketsError && <p className="form-message error">{ticketsError}</p>}

            {ticketsLoading ? (
              <p className="muted-text">Loading support tickets...</p>
            ) : tickets.length ? (
              <div className="support-table-wrapper">
                <table className="support-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Customer</th>
                      <th>Message</th>
                      <th>Status</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((ticket) => (
                      <tr key={ticket._id}>
                        <td>
                          <strong>{ticket.subject}</strong>
                          <div className="muted-text">{ticket.email}</div>
                        </td>
                        <td>{ticket.name}</td>
                        <td className="support-message-cell">{ticket.message}</td>
                        <td>
                          <select
                            value={ticket.status}
                            onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                            disabled={statusUpdating[ticket._id]}
                          >
                            {statusOptions.map((option) => (
                              <option key={option} value={option}>
                                {option.replace("_", " ")}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>{new Date(ticket.updatedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted-text">No support tickets yet.</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default Support;
