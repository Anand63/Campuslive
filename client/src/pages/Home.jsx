import React, { useContext, useEffect, useState } from "react";
import SearchBar from "../components/SearchBar";
import EventCard from "../components/Event";
import { AppContext } from "../contexts/AppContext";
import axios from "axios";
import { toast } from "react-hot-toast";

const API = import.meta.env.VITE_API_URL;

const Home = () => {
  const { events, setEvents, user } = useContext(AppContext);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API}/get-events`);
      setEvents(res.data.data || []);
    } catch {
      toast.error("Failed to load events");
    }
  };

  const registerEvent = async (eventId) => {
    if (!user) {
      toast.error("Please login to register for events");
      return;
    }
    try {
      const res = await axios.put(
        `${API}/register-user/${eventId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = res.data;
      if (data.success) {
        toast.success(data.message);
        fetchEvents(); // refresh so registered count updates
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Registration failed");
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const liveEvents = events.filter((e) => e.status === "live");
  const completedEvents = events.filter((e) => e.status === "completed");

  const renderSection = (title, list, showRegister) => {
    if (list.length === 0) return null;
    return (
      <div className="mb-10">
        <h2 className="text-lg font-bold text-gray-700 mb-4 px-1">{title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {list.map((event) => (
            <EventCard
              key={event._id}
              {...event}
              onClick={showRegister ? () => registerEvent(event._id) : null}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div>
      <SearchBar />
      <div className="w-full lg:w-[55vw] mx-auto px-5 my-6">
        {events.length === 0 ? (
          <p className="text-center text-gray-400 py-20">No events found.</p>
        ) : (
          <>
            {renderSection("🔴 Live Now", liveEvents, false)}
            {renderSection("📅 Upcoming Events", upcomingEvents, true)}
            {renderSection("✅ Past Events", completedEvents, false)}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
