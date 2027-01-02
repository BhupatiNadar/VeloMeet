
"use client";

import { useEffect, useState } from "react";
import { useWebRTC } from "@/hooks/useWebRTC";
import MeetingChat from "@/components/meeting/MeetingChat";
import ParticipantGrid from "@/components/meeting/ParticipantGrid";
import MeetingInvite from "@/components/meeting/MeetingInvite";

type Participant = {
  socketId: string;
  displayName: string;
};

type JoinResponse = {
  success: boolean;
  participants?: Participant[];
  error?: string;
};

type WebRTCMeetingTestProps = {
  meetingId: string;
};

export default function WebRTCMeetingTest({meetingId,}:WebRTCMeetingTestProps) {
  const {
    socket,
    isConnected,
    localStream,
    remoteStreams,
    mediaError,
    startCall,
    leaveCall,
    toggleMicrophone,
    toggleCamera,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenSharing,
    startScreenSharing,
    stopScreenSharing,
  } = useWebRTC();

  const [displayName, setDisplayName] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isJoined, setIsJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [isSharingLoading, setIsSharingLoading] = useState(false);

  // const meetingId = "velomeet-123";

  // Listen for participant join and leave events
  useEffect(() => {
    const handleParticipantJoined = (participant: Participant) => {
      setParticipants((previous) => [
        ...previous.filter(
          (item) => item.socketId !== participant.socketId
        ),
        participant,
      ]);
    };

    const handleParticipantLeft = (participant: Participant) => {
      setParticipants((previous) =>
        previous.filter(
          (item) => item.socketId !== participant.socketId
        )
      );
    };

    socket.on("participant:joined", handleParticipantJoined);
    socket.on("participant:left", handleParticipantLeft);

    return () => {
      socket.off("participant:joined", handleParticipantJoined);
      socket.off("participant:left", handleParticipantLeft);
    };
  }, [socket]);

  // Join meeting
  const joinMeeting = () => {
    if (!displayName.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    socket.emit(
      "meeting:join",
      {
        meetingId,
        displayName: displayName.trim(),
      },
      async (response: JoinResponse) => {
        if (!response.success) {
          setMessage(response.error ?? "Unable to join meeting.");
          return;
        }

        const self: Participant = {
          socketId: socket.id ?? "",
          displayName: displayName.trim(),
        };

        setParticipants([
          ...(response.participants ?? []).filter(
            (participant) => participant.socketId !== self.socketId
          ),
          self,
        ]);

        setIsJoined(true);
        setMessage("Joined meeting. Starting camera...");

        try {
          await startCall();

          setMessage("Meeting joined successfully!");
        } catch (error) {
          console.error("Meeting media initialization failed:", error);

          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to initialize camera and microphone."
          );
        }
      }
    );
  };

  // Toggle microphone
  const handleToggleMicrophone = () => {
    toggleMicrophone();
  };

  // Toggle camera
  const handleToggleCamera = () => {
    toggleCamera();
  };

  // Start or stop screen sharing
  const handleScreenShare = async () => {
    if (isSharingLoading) return;

    setIsSharingLoading(true);

    try {
      if (isScreenSharing) {
        await stopScreenSharing();
        setMessage("Screen sharing stopped. Camera restored.");
      } else {
        await startScreenSharing();
        setMessage("You are now sharing your screen.");
      }
    } catch (error) {
      console.error("Screen sharing error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to start screen sharing."
      );
    } finally {
      setIsSharingLoading(false);
    }
  };

  // Leave meeting
  const handleLeaveMeeting = () => {
    socket.emit("meeting:leave", () => {
      leaveCall();

      setIsJoined(false);
      setParticipants([]);
      setIsSharingLoading(false);

      setMessage("You left the meeting.");
    });
  };

  // Remove duplicate participants
  const uniqueParticipants = participants.filter(
    (participant, index, array) =>
      array.findIndex(
        (item) => item.socketId === participant.socketId
      ) === index
  );

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">

      {/* Header */}
      <header>
        <h1 className="text-3xl font-bold">
          VeloMeet WebRTC Test
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Socket:{" "}
          {isConnected ? "Connected" : "Disconnected"}
        </p>

        {isJoined && (
          <p className="text-sm text-green-600 mt-1">
            Meeting ID: {meetingId}
          </p>
        )}
      </header>

      {/* Join Meeting */}
      {!isJoined && (
        <div className="flex flex-wrap gap-3">
          <input
            value={displayName}
            onChange={(event) =>
              setDisplayName(event.target.value)
            }
            placeholder="Enter your name"
            className="border rounded-lg p-3 text-black"
          />

          <button
            onClick={joinMeeting}
            disabled={!isConnected}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            Join Meeting
          </button>
        </div>
      )}

      {/* Meeting Status */}
      {message && (
        <p className="text-sm text-gray-500">
          {message}
        </p>
      )}

      {/* Media Error */}
      {mediaError && (
        <p className="text-red-500 bg-red-500/10 p-3 rounded-lg">
          Camera/Microphone error: {mediaError}
        </p>
      )}

      {/* Screen Sharing Status */}
      {isJoined && isScreenSharing && (
        <div className="flex items-center gap-2 bg-green-500/10 text-green-600 p-3 rounded-lg">
          <span className="animate-pulse">●</span>
          You are currently sharing your screen.
        </div>
      )}

      {/* Meeting Controls */}
      {isJoined && (
        <div className="flex flex-wrap items-center gap-3">

          {/* Microphone */}
          <button
            onClick={handleToggleMicrophone}
            disabled={!localStream?.getAudioTracks().length}
            className={`px-5 py-3 rounded-xl text-white transition-colors disabled:opacity-50 ${
              isMicrophoneEnabled
                ? "bg-gray-700 hover:bg-gray-600"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {isMicrophoneEnabled
              ? "🎤 Mute"
              : "🔇 Unmute"}
          </button>

          {/* Camera */}
          <button
            onClick={handleToggleCamera}
            disabled={
              !localStream?.getVideoTracks().length ||
              isScreenSharing
            }
            title={
              isScreenSharing
                ? "Stop screen sharing to control your camera"
                : "Toggle camera"
            }
            className={`px-5 py-3 rounded-xl text-white transition-colors disabled:opacity-50 ${
              isCameraEnabled
                ? "bg-gray-700 hover:bg-gray-600"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {isCameraEnabled
              ? "📹 Camera Off"
              : "📷 Camera On"}
          </button>

          {/* Screen Sharing */}
          <button
            onClick={handleScreenShare}
            disabled={isSharingLoading}
            className={`px-5 py-3 rounded-xl text-white transition-colors disabled:opacity-50 ${
              isScreenSharing
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isSharingLoading
              ? "Please wait..."
              : isScreenSharing
                ? "⏹ Stop Sharing"
                : "🖥️ Share Screen"}
          </button>

          {/* Leave Meeting */}
          <button
            onClick={handleLeaveMeeting}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl"
          >
            <span className="mr-2">📞</span>
            Leave Meeting
          </button>

        </div>
      )}

      {/* Dynamic Participant Grid */}
      {isJoined && (
        <ParticipantGrid
          participants={uniqueParticipants}
          localSocketId={socket.id}
          localStream={localStream}
          remoteStreams={remoteStreams}
          localDisplayName={displayName}
        />
      )}

      {/* Meeting Chat */}
      {isJoined && (
        <MeetingChat isJoined={isJoined} />
      )}
    <MeetingInvite meetingId={meetingId} />
    </main>
  );
}
