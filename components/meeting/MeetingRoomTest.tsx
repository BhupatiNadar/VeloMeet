
"use client";

import { useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import MeetingChat from "@/components/meeting/MeetingChat";

type Participant = {
  socketId: string;
  displayName: string;
};

type JoinResponse = {
  success: boolean;
  participants?: Participant[];
  error?: string;
};

export default function MeetingRoomTest() {
  const { socket, isConnected } = useSocket();

  const [meetingId] = useState("velomeet-123");
  const [displayName, setDisplayName] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isJoined, setIsJoined] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleParticipantJoined = (participant: Participant) => {
      setParticipants((prev) => [
        ...prev.filter((p) => p.socketId !== participant.socketId),
        participant,
      ]);
    };

    const handleParticipantLeft = (participant: Participant) => {
      setParticipants((prev) =>
        prev.filter((p) => p.socketId !== participant.socketId)
      );
    };

    socket.on("participant:joined", handleParticipantJoined);
    socket.on("participant:left", handleParticipantLeft);

    return () => {
      socket.off("participant:joined", handleParticipantJoined);
      socket.off("participant:left", handleParticipantLeft);
    };
  }, [socket]);

  
  const joinMeeting = () => {
    if (!displayName.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    console.log("Sending meeting join request...");

    socket.emit(
      "meeting:join",
      {
        meetingId,
        displayName: displayName.trim(),
      },
      (response: JoinResponse) => {
        console.log("Server join response:", response);

        if (!response.success) {
          setMessage(response.error ?? "Unable to join meeting.");
          return;
        }

        const self: Participant = {
          socketId: socket.id ?? "",
          displayName: displayName.trim(),
        };

        const updatedParticipants = [
          ...(response.participants ?? []),
          self,
        ];

        console.log("Updating participants:", updatedParticipants);

        setParticipants(updatedParticipants);
        setIsJoined(true);
        setMessage("Successfully joined the meeting!");
      }
    );
  };


  const leaveMeeting = () => {
    socket.emit("meeting:leave", () => {
      setIsJoined(false);
      setParticipants([]);
      setMessage("You left the meeting.");
    });
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 border rounded-xl space-y-5">
      <h1 className="text-2xl font-bold">VeloMeet Room Test</h1>

      <p>
        Socket status:{" "}
        <span className={isConnected ? "text-green-500" : "text-red-500"}>
          {isConnected ? "Connected" : "Disconnected"}
        </span>
      </p>

      <p>
        Meeting ID: <strong>{meetingId}</strong>
      </p>

      {!isJoined && (
        <div className="space-y-3">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Enter your name"
            className="w-full border rounded-lg p-3"
          />

          <button
            onClick={joinMeeting}
            disabled={!isConnected}
            className="w-full bg-blue-600 text-white p-3 rounded-lg disabled:opacity-50"
          >
            Join Meeting
          </button>
        </div>
      )}

      {isJoined && (
        <button
          onClick={leaveMeeting}
          className="w-full bg-red-600 text-white p-3 rounded-lg"
        >
          Leave Meeting
        </button>
      )}

      <div className="space-y-2">
        <h2 className="font-semibold">
          Participants ({participants.length})
        </h2>

        {participants.map((participant) => (
          <div
            key={participant.socketId}
            className="p-3 bg-gray-100 text-gray-900 rounded-lg"
          >
            {participant.displayName}
            {participant.socketId === socket.id && " (You)"}
          </div>
        ))}
      </div>

      {message && <p className="text-sm">{message}</p>}

      <MeetingChat isJoined={isJoined} />
    </div>
  );
}
