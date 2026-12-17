import { useEffect, useMemo, useState } from "react";

const emptyForm = {
  name: "",
  date: "",
  time: "",
  location: "",
  description: ""
};

function App() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadEvents() {
      try {
        const response = await fetch("/api/events");
        if (!response.ok) throw new Error("Could not load events.");
        setEvents(await response.json());
      } catch {
        setMessage("Could not connect to storage. Run locally or configure Vercel Blob.");
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  async function persist(nextEvents) {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/events", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events: nextEvents })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Save failed.");
      setEvents(nextEvents);
      setMessage("Changes saved successfully.");
      return true;
    } catch (error) {
      setMessage(error.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.date || !form.location.trim()) {
      setMessage("Please enter the event name, date and location.");
      return;
    }

    let nextEvents;
    if (editingId !== null) {
      nextEvents = events.map((item) =>
        item.id === editingId ? { ...item, ...form } : item
      );
    } else {
      nextEvents = [
        { id: Date.now(), ...form, createdAt: new Date().toISOString() },
        ...events
      ];
    }

    const saved = await persist(nextEvents);
    if (saved) {
      setForm(emptyForm);
      setEditingId(null);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name || "",
      date: item.date || "",
      time: item.time || "",
      location: item.location || "",
      description: item.description || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEvent(id) {
    if (!window.confirm("Delete this event?")) return;
    await persist(events.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(emptyForm);
    }
  }

  const visibleEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((item) =>
      [item.name, item.location, item.description]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [events, search]);

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="/">Event<span>Manager</span></a>
        <span className="storage-badge">JSON file storage</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">PLAN • ORGANIZE • MANAGE</p>
          <h1>Every event,<br /><span>under control.</span></h1>
          <p className="hero-copy">Create and manage your events from one simple dashboard.</p>
        </div>
        <div className="hero-count">
          <strong>{events.length}</strong>
          <span>Total events</span>
        </div>
      </section>

      {message && <div className="notice" role="status">{message}</div>}

      <section className="content-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">EVENT DETAILS</p>
              <h2>{editingId !== null ? "Update event" : "Add an event"}</h2>
            </div>
            {editingId !== null && (
              <button type="button" className="text-button" onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}>Cancel</button>
            )}
          </div>

          <label>
            Event name *
            <input name="name" value={form.name} onChange={updateField}
              placeholder="e.g. Tech Conference" required />
          </label>

          <div className="two-cols">
            <label>
              Date *
              <input type="date" name="date" value={form.date}
                onChange={updateField} required />
            </label>
            <label>
              Time
              <input type="time" name="time" value={form.time}
                onChange={updateField} />
            </label>
          </div>

          <label>
            Location *
            <input name="location" value={form.location} onChange={updateField}
              placeholder="e.g. Coimbatore" required />
          </label>

          <label>
            Description
            <textarea name="description" value={form.description}
              onChange={updateField} placeholder="Add a short description..." rows="4" />
          </label>

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId !== null ? "Save changes" : "＋ Create event"}
          </button>
        </form>

        <section className="events-section">
          <div className="events-heading">
            <div>
              <p className="eyebrow">YOUR SCHEDULE</p>
              <h2>All events <span className="count-pill">{events.length}</span></h2>
            </div>
            <input className="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..." aria-label="Search events" />
          </div>

          {loading ? (
            <div className="empty-state">Loading events...</div>
          ) : visibleEvents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✳</div>
              <h3>{search ? "No matching events" : "No events yet"}</h3>
              <p>{search ? "Try another search term." : "Create your first event using the form."}</p>
            </div>
          ) : (
            <div className="event-list">
              {visibleEvents.map((item) => (
                <article className="event-card" key={item.id}>
                  <div className="date-tile">
                    <strong>{new Date(`${item.date}T00:00:00`).toLocaleDateString("en", { day: "2-digit" })}</strong>
                    <span>{new Date(`${item.date}T00:00:00`).toLocaleDateString("en", { month: "short" })}</span>
                  </div>
                  <div className="event-info">
                    <h3>{item.name}</h3>
                    <p className="event-meta">⌖ {item.location}{item.time ? `  ·  ${item.time}` : ""}</p>
                    {item.description && <p className="description">{item.description}</p>}
                  </div>
                  <div className="card-actions">
                    <button type="button" onClick={() => startEdit(item)}>Edit</button>
                    <button type="button" className="delete-button" onClick={() => deleteEvent(item.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      <footer>Event Manager <span>•</span> React + JSON storage</footer>
    </main>
  );
}

export default App;
