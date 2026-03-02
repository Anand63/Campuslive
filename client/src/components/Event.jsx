import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { FiUsers, FiCalendar, FiMapPin } from "react-icons/fi";
import { AppContext } from "../contexts/AppContext";

const statusConfig = {
  upcoming: { badge: "bg-blue-100 text-blue-700", label: "Upcoming" },
  live: { badge: "bg-green-100 text-green-700", label: "🔴 Live" },
  completed: { badge: "bg-gray-100 text-gray-500", label: "Completed" },
};

const EventCard = ({
  _id,
  title = "Event Title",
  description = "",
  date = "",
  time = "",
  venue = "",
  registeredUsers = [],
  maxParticipants = 100,
  status = "upcoming",
  onClick,
}) => {
  const { user } = useContext(AppContext);
  const cfg = statusConfig[status] || statusConfig.upcoming;

  const isRegistered = user
    ? registeredUsers.some((u) =>
      (typeof u === "string" ? u : u._id)?.toString() === user._id?.toString()
    )
    : false;

  const canRegister = status === "upcoming" && !isRegistered && !!user && user.role !== "admin";
  const isFull = registeredUsers.length >= maxParticipants;

  const buttonLabel = () => {
    if (status === "live") return "🔴 Live";
    if (status === "completed") return "Completed";
    if (!user) return "Login to Register";
    if (user.role === "admin") return null; // No button for admin on home
    if (isRegistered) return "✓ Registered";
    if (isFull) return "Full";
    return "Register";
  };

  const label = buttonLabel();

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
      {/* Status bar */}
      <div className={`h-1 w-full ${status === "live" ? "bg-green-400" : status === "completed" ? "bg-gray-300" : "bg-amber-300"}`} />

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/event/${_id}`}
            className="text-base font-semibold text-gray-800 hover:text-amber-600 hover:underline leading-snug"
          >
            {title}
          </Link>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>

        <p className="text-sm text-gray-500 leading-relaxed flex-1">
          {description.length > 90 ? description.slice(0, 90) + "…" : description}
        </p>

        <div className="text-xs text-gray-400 space-y-1 mt-1">
          <div className="flex items-center gap-1.5">
            <FiCalendar size={11} />
            <span>{date} at {time}</span>
          </div>
          {venue && (
            <div className="flex items-center gap-1.5">
              <FiMapPin size={11} />
              <span>{venue}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <FiUsers size={11} />
            <span>{registeredUsers.length} / {maxParticipants} participants</span>
          </div>
        </div>

        {label !== null && (
          <button
            onClick={canRegister ? onClick : undefined}
            disabled={!canRegister}
            className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition-all ${canRegister
                ? "bg-amber-400 hover:bg-amber-500 text-white cursor-pointer"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
          >
            {label}
          </button>
        )}
      </div>
    </div>
  );
};

export default EventCard;
