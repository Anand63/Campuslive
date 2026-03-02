import React, { useContext, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AppContext } from "../contexts/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";
import { FiUsers, FiCalendar, FiMapPin, FiArrowLeft } from "react-icons/fi";

const API = import.meta.env.VITE_API_URL;

const Event = () => {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AppContext);

  useEffect(() => {
    const getEventById = async () => {
      try {
        const res = await axios.get(`${API}/get-event-by-id/${eventId}`);
        const data = res.data;
        if (data.success) {
          setEvent(data.data);
        } else {
          toast.error(data.message);
        }
      } catch {
        toast.error("Failed to load event");
      } finally {
        setLoading(false);
      }
    };
    getEventById();
  }, [eventId]);

  const statusStyle = (status) => {
    const map = {
      upcoming: "bg-blue-100 text-blue-700",
      live: "bg-green-100 text-green-700 animate-pulse",
      completed: "bg-gray-100 text-gray-600",
    };
    return `px-3 py-1 rounded-full text-sm font-semibold capitalize ${map[status] || "bg-gray-100"}`;
  };

  if (loading)
    return <div className="text-center py-20 text-gray-400">Loading event...</div>;

  if (!event)
    return <div className="text-center py-20 text-gray-400">Event not found.</div>;

  return (
    <div className="w-full sm:w-[55vw] mx-auto px-5 my-10">
      <Link to="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <FiArrowLeft /> Back to Events
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-gray-800">{event.title}</h1>
          <span className={statusStyle(event.status)}>{event.status}</span>
        </div>

        {/* Description */}
        <p className="text-gray-500 leading-relaxed">{event.description}</p>

        {/* Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-gray-600">
            <FiCalendar className="text-amber-500" />
            <span>{event.date} — {event.time}</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-gray-600">
            <FiMapPin className="text-amber-500" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-gray-600">
            <FiUsers className="text-amber-500" />
            <span>{event.registeredUsers?.length || 0} / {event.maxParticipants} registered</span>
          </div>
        </div>
      </div>

      {/* Participants — admin or all users can see */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <FiUsers /> Registered Participants ({event.registeredUsers?.length || 0})
        </h2>
        {event.registeredUsers?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {event.registeredUsers.map((u) => (
              <div
                key={u._id}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl ${u._id === user?._id ? "bg-amber-50 border border-amber-200" : "bg-gray-50"
                  }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${u._id === user?._id ? "bg-amber-400 text-white" : "bg-amber-100 text-amber-600"
                    }`}
                >
                  {u.firstName?.[0]}
                </div>
                <span className="text-gray-700 font-medium">
                  {u.firstName} {u.lastName}
                  {u._id === user?._id && <span className="text-amber-500 text-xs ml-1">(you)</span>}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No participants yet. Be the first to register!</p>
        )}
      </div>
    </div>
  );
};

export default Event;
