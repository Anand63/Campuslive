import React, { useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../contexts/AppContext";
import { JitsiMeeting } from "@jitsi/react-sdk";
import toast from "react-hot-toast";
import axios from "axios";

const Room = () => {
  const { roomId } = useParams();
  const { user } = useContext(AppContext);
  const navigate = useNavigate();

  const handleEndLive = async () => {
    try {
      const res = await axios.put(
        import.meta.env.VITE_API_URL + `/end-event/${roomId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (res.data.success) {
        toast.success("Event ended successfully");
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to end event");
    }
  };

  const handleLeave = () => {
    if (user.role === "admin") {
      if (window.confirm("Do you want to mark the event as Completed? Click OK to end it, or Cancel to just leave the room.")) {
        handleEndLive();
      } else {
        navigate("/dashboard");
      }
    } else {
      navigate("/dashboard");
    }
  };

  if (!user) return <div className="p-10 text-center text-gray-500">Loading room...</div>;

  return (
    <div className="w-full h-[85vh] bg-black">
      <JitsiMeeting
        domain="meet.jit.si"
        roomName={`CampusLive_Event_${roomId}`}
        configOverwrite={{
          startWithAudioMuted: user.role !== "admin", // Users start muted
          startWithVideoMuted: user.role !== "admin", // Users start without video
          prejoinPageEnabled: false, // Jump straight into the meeting
        }}
        interfaceConfigOverwrite={{
          DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
        }}
        userInfo={{
          displayName: `${user.firstName} ${user.lastName} ${user.role === "admin" ? "👑 (Host)" : ""}`,
        }}
        onReadyToClose={handleLeave}
        getIFrameRef={(iframeRef) => {
          iframeRef.style.height = "100%";
          iframeRef.style.width = "100%";
        }}
      />
    </div>
  );
};

export default Room;
