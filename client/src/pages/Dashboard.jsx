import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../contexts/AppContext";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { toast } from "react-hot-toast";
import axios from "axios";
import { FiTrash2, FiPlay, FiSquare, FiUsers, FiCalendar, FiMapPin } from "react-icons/fi";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

// ─── Admin Dashboard ──────────────────────────────────────────────
const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API}/get-events`);
      setEvents(res.data.data || []);
    } catch {
      toast.error("Failed to load events");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const createEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData(e.target);
      const rawDate = formData.get("date");
      const rawTime = formData.get("time");

      const formattedDate = new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(rawDate));

      const [hours, minutes] = rawTime.split(":");
      const formattedTime = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "numeric",
        hour12: true,
      }).format(new Date(0, 0, 0, hours, minutes));

      const payload = {
        title: formData.get("title"),
        description: formData.get("description"),
        date: formattedDate,
        time: formattedTime,
        venue: formData.get("venue"),
        maxParticipants: parseInt(formData.get("maxParticipants")) || 100,
      };

      const res = await axios.post(`${API}/create-event`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = res.data;
      if (data.success) {
        toast.success(data.message);
        e.target.reset();
        fetchEvents();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async (eventId) => {
    try {
      const res = await axios.put(`${API}/start-event/${eventId}`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.data.success) { toast.success(res.data.message); fetchEvents(); }
      else toast.error(res.data.message);
    } catch { toast.error("Failed to start event"); }
  };

  const handleEnd = async (eventId) => {
    try {
      const res = await axios.put(`${API}/end-event/${eventId}`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.data.success) { toast.success(res.data.message); fetchEvents(); }
      else toast.error(res.data.message);
    } catch { toast.error("Failed to end event"); }
  };

  const handleDelete = async (eventId) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const res = await axios.delete(`${API}/delete-event/${eventId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.data.success) { toast.success(res.data.message); fetchEvents(); }
      else toast.error(res.data.message);
    } catch { toast.error("Failed to delete event"); }
  };

  const statusBadge = (status) => {
    const map = {
      upcoming: "bg-blue-100 text-blue-700",
      live: "bg-green-100 text-green-700",
      completed: "bg-gray-100 text-gray-600",
    };
    return `px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || "bg-gray-100"}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-5 py-8 space-y-10">
      {/* Create Event Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6">➕ Create New Event</h2>
        <form onSubmit={createEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input type="text" id="title" placeholder="Event Title *" />
          <Input type="text" id="venue" placeholder="Venue / Online Link *" />
          <Input type="date" id="date" />
          <Input type="time" id="time" />
          <Input type="number" id="maxParticipants" placeholder="Max Participants (default 100)" />
          <textarea
            name="description"
            required
            className="sm:col-span-2 py-3 px-5 rounded-lg w-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-300 text-gray-700 resize-none"
            placeholder="Event Description *"
            rows={3}
          />
          <div className="sm:col-span-2">
            <Button text={loading ? "Creating..." : "Create Event"} />
          </div>
        </form>
      </div>

      {/* All Events Table */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">📋 All Events ({events.length})</h2>
        <div className="space-y-3">
          {events.length === 0 ? (
            <p className="text-gray-400 text-center py-10">No events yet. Create one above!</p>
          ) : (
            events.map((event) => (
              <div key={event._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Link to={`/event/${event._id}`} className="font-semibold text-gray-800 hover:underline">
                        {event.title}
                      </Link>
                      <span className={statusBadge(event.status)}>{event.status}</span>
                    </div>
                    <p className="text-xs text-gray-400 flex flex-wrap gap-3">
                      <span className="flex items-center gap-1"><FiCalendar size={11} /> {event.date} at {event.time}</span>
                      <span className="flex items-center gap-1"><FiMapPin size={11} /> {event.venue}</span>
                      <span className="flex items-center gap-1"><FiUsers size={11} /> {event.registeredUsers?.length || 0} / {event.maxParticipants}</span>
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {event.status === "upcoming" && (
                      <button
                        onClick={() => handleStart(event._id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <FiPlay size={11} /> Go Live
                      </button>
                    )}
                    {event.status === "live" && (
                      <>
                        <Link
                          to={`/room/${event._id}`}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          <FiUsers size={11} /> Join Room
                        </Link>
                        <button
                          onClick={() => handleEnd(event._id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-800 transition-colors"
                        >
                          <FiSquare size={11} /> End
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(event._id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <FiTrash2 size={11} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ─── User Dashboard ───────────────────────────────────────────────
const UserDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRegisteredEvents = async () => {
    try {
      const res = await axios.get(`${API}/get-registered-events`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setEvents(res.data.data || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegisteredEvents();
  }, []);

  const handleCancel = async (eventId) => {
    try {
      const res = await axios.put(`${API}/cancel-registration/${eventId}`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        fetchRegisteredEvents();
      } else {
        toast.error(res.data.message);
      }
    } catch { toast.error("Failed to cancel registration"); }
  };

  const statusBadge = (status) => {
    const map = {
      upcoming: "bg-blue-100 text-blue-700",
      live: "bg-green-100 text-green-700",
      completed: "bg-gray-100 text-gray-600",
    };
    return `px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || "bg-gray-100"}`;
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading your events...</div>;

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <h2 className="text-xl font-bold text-gray-800 mb-6">🎟️ My Registered Events ({events.length})</h2>
      {events.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">You haven&apos;t registered for any events yet.</p>
          <Link to="/" className="text-amber-500 font-semibold hover:underline">Browse Events →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div key={event._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <Link to={`/event/${event._id}`} className="font-semibold text-gray-800 hover:underline">
                    {event.title}
                  </Link>
                  <span className={statusBadge(event.status)}>{event.status}</span>
                </div>
                <p className="text-xs text-gray-400 flex flex-wrap gap-3">
                  <span className="flex items-center gap-1"><FiCalendar size={11} /> {event.date} at {event.time}</span>
                  <span className="flex items-center gap-1"><FiMapPin size={11} /> {event.venue}</span>
                </p>
              </div>
              {event.status === "upcoming" && (
                <button
                  onClick={() => handleCancel(event._id)}
                  className="text-xs px-3 py-1.5 bg-red-50 text-red-500 border border-red-200 rounded-lg hover:bg-red-100 transition-colors flex-shrink-0"
                >
                  Cancel
                </button>
              )}
              {event.status === "live" && (
                <Link
                  to={`/room/${event._id}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400 text-white font-medium text-xs rounded-lg hover:bg-amber-500 transition-colors flex-shrink-0"
                >
                  <FiUsers size={12} /> Join Room
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useContext(AppContext);

  if (!user) return null;

  return user.role === "admin" ? <AdminDashboard /> : <UserDashboard />;
};

export default Dashboard;
