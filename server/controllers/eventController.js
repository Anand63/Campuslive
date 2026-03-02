const Event = require("../models/Event");
const ROLES = require("../lib/roles");
const User = require("../models/User");

const createEvent = async (req, res) => {
  if (req.role !== ROLES.admin) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to create an event",
      data: null,
    });
  }

  const userId = req.id;
  const { title, description, date, time, venue, maxParticipants } = req.body;

  try {
    const event = await Event.create({
      title,
      description,
      date,
      time,
      venue,
      maxParticipants: maxParticipants || 100,
      creator: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const deleteEvent = async (req, res) => {
  if (req.role !== ROLES.admin) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to delete an event",
      data: null,
    });
  }

  const { eventId } = req.params;

  try {
    const event = await Event.findByIdAndDelete(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: null,
      });
    }

    // Remove this event from all users' registeredEvents
    await User.updateMany(
      { registeredEvents: eventId },
      { $pull: { registeredEvents: eventId } }
    );

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const registerUser = async (req, res) => {
  const userId = req.id;
  const { eventId } = req.params;

  try {
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: null,
      });
    }

    if (event.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Registration is closed for this event",
        data: null,
      });
    }

    if (event.registeredUsers.length >= event.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: "Event is full",
        data: null,
      });
    }

    const isUserRegistered = event.registeredUsers.some(
      (registeredUserId) => registeredUserId.toString() === userId
    );

    if (isUserRegistered) {
      return res.status(400).json({
        success: false,
        message: "You are already registered for this event",
        data: null,
      });
    }

    event.registeredUsers.push(userId);
    await event.save();

    const user = await User.findById(userId);
    user.registeredEvents.push(eventId);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Registered successfully!",
      data: event,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const cancelRegistration = async (req, res) => {
  const userId = req.id;
  const { eventId } = req.params;

  try {
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: null,
      });
    }

    if (event.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel registration for a live or completed event",
        data: null,
      });
    }

    event.registeredUsers = event.registeredUsers.filter(
      (id) => id.toString() !== userId
    );
    await event.save();

    await User.findByIdAndUpdate(userId, {
      $pull: { registeredEvents: eventId },
    });

    return res.status(200).json({
      success: true,
      message: "Registration cancelled successfully",
      data: null,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate({
        path: "registeredUsers",
        select: "firstName lastName",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      data: events,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const getRegisteredEvents = async (req, res) => {
  const userId = req.id;
  try {
    const userWithEvents = await User.findById(userId).populate({
      path: "registeredEvents",
      populate: { path: "registeredUsers", select: "firstName lastName" },
    });

    if (!userWithEvents) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      data: userWithEvents.registeredEvents || [],
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message, data: null });
  }
};

const getEventById = async (req, res) => {
  const { eventId } = req.params;

  try {
    const eventData = await Event.findById(eventId).populate({
      path: "registeredUsers",
      select: "firstName lastName role",
    });

    if (!eventData) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event fetched successfully",
      data: eventData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const searchEvent = async (req, res) => {
  const { search } = req.query;

  try {
    const events = await Event.find({
      $or: [
        { title: { $regex: new RegExp(search, "i") } },
        { description: { $regex: new RegExp(search, "i") } },
        { venue: { $regex: new RegExp(search, "i") } },
      ],
    }).populate({ path: "registeredUsers", select: "firstName lastName" });

    return res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      data: events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const startEvent = async (req, res) => {
  if (req.role !== ROLES.admin) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to start an event",
      data: null,
    });
  }

  const { eventId } = req.params;

  try {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { status: "live" },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found", data: null });
    }

    return res.status(200).json({
      success: true,
      message: "Event is now live!",
      data: event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const endEvent = async (req, res) => {
  if (req.role !== ROLES.admin) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to end an event",
      data: null,
    });
  }

  const { eventId } = req.params;

  try {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { status: "completed" },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found", data: null });
    }

    return res.status(200).json({
      success: true,
      message: "Event marked as completed",
      data: event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

module.exports = {
  createEvent,
  deleteEvent,
  registerUser,
  cancelRegistration,
  getEvents,
  getRegisteredEvents,
  getEventById,
  searchEvent,
  startEvent,
  endEvent,
};
