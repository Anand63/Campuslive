const router = require("express").Router();
const {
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
} = require("../controllers/eventController");
const verifyToken = require("../middlewares/verifyToken");

router.post("/create-event", verifyToken, createEvent);
router.delete("/delete-event/:eventId", verifyToken, deleteEvent);
router.put("/register-user/:eventId", verifyToken, registerUser);
router.put("/cancel-registration/:eventId", verifyToken, cancelRegistration);
router.get("/get-events", getEvents);
router.get("/get-registered-events", verifyToken, getRegisteredEvents);
router.get("/get-event-by-id/:eventId", getEventById);
router.get("/search-event", searchEvent);
router.put("/start-event/:eventId", verifyToken, startEvent);
router.put("/end-event/:eventId", verifyToken, endEvent);

module.exports = router;
