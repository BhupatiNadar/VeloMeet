
import { createServer } from "node:http";
import next from "next";
import { Server, Socket } from "socket.io";
import { randomUUID } from "node:crypto";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT ?? 3000);

type Participant = {
  socketId: string;
  displayName: string;
};

async function startServer() {
  const app = next({ dev, hostname, port });

  await app.prepare();

  const handle = app.getRequestHandler();

  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    cors: {
      origin:
        process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  // Get participants currently inside a meeting room
  function getParticipants(roomId: string): Participant[] {
    const roomSockets = io.sockets.adapter.rooms.get(roomId);

    if (!roomSockets) return [];

    return Array.from(roomSockets).flatMap((socketId) => {
      const participantSocket = io.sockets.sockets.get(socketId);

      if (!participantSocket) return [];

      return [
        {
          socketId,
          displayName: participantSocket.data.displayName ?? "Guest",
        },
      ];
    });
  }

  // Remove participant from their current meeting
  async function leaveMeeting(socket: Socket) {
    const meetingId = socket.data.meetingId as string | undefined;

    if (!meetingId) return;

    const participant: Participant = {
      socketId: socket.id,
      displayName: socket.data.displayName ?? "Guest",
    };

    await socket.leave(meetingId);

    socket.to(meetingId).emit("participant:left", participant);

    socket.data.meetingId = undefined;

    console.log(`${participant.displayName} left ${meetingId}`);
  }

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Connection test
    socket.on("test:ping", (message: string) => {
      console.log("Received:", message);

      socket.emit("test:pong", {
        message: "Socket.IO is working!",
        received: message,
      });
    });


    // Real-time meeting chat
    socket.on("meeting:chat:send", (payload, callback) => {
      try {
        const meetingId = socket.data.meetingId as string | undefined;
        const displayName = socket.data.displayName as string | undefined;

        // User must be inside a meeting
        if (!meetingId || !displayName) {
          callback?.({
            success: false,
            error: "You must join a meeting first.",
          });
          return;
        }

        // Validate message
        const content =
          typeof payload?.content === "string"
            ? payload.content.trim()
            : "";

        if (!content || content.length > 1000) {
          callback?.({
            success: false,
            error: "Message must contain 1-1000 characters.",
          });
          return;
        }

        const chatMessage = {
          id: randomUUID(),
          meetingId,
          senderId: socket.id,
          senderName: displayName,
          content,
          createdAt: new Date().toISOString(),
        };

        // Broadcast to everyone in this meeting, including sender
        io.to(meetingId).emit("meeting:chat:message", chatMessage);

        callback?.({
          success: true,
        });

      } catch (error) {
        console.error("Chat error:", error);

        callback?.({
          success: false,
          error: "Unable to send message.",
        });
      }
    });


    // Join a meeting
    socket.on("meeting:join", async (payload, callback) => {
      try {
        const { meetingId, displayName } = payload ?? {};

        if (
          typeof meetingId !== "string" ||
          !/^[a-zA-Z0-9_-]{3,100}$/.test(meetingId)
        ) {
          callback?.({
            success: false,
            error: "Invalid meeting ID",
          });
          return;
        }

        if (
          typeof displayName !== "string" ||
          !displayName.trim() ||
          displayName.trim().length > 50
        ) {
          callback?.({
            success: false,
            error: "Invalid display name",
          });
          return;
        }

        // Avoid duplicate joins
        if (socket.data.meetingId === meetingId) {
          callback?.({
            success: true,
            participants: getParticipants(meetingId),
          });
          return;
        }

        // Leave the previous meeting if switching rooms
        await leaveMeeting(socket);

        // Get existing participants before joining
        const existingParticipants = getParticipants(meetingId);

        socket.data.displayName = displayName.trim();
        socket.data.meetingId = meetingId;

        await socket.join(meetingId);

        // Notify existing participants
        socket.to(meetingId).emit("participant:joined", {
          socketId: socket.id,
          displayName: socket.data.displayName,
        });

        callback?.({
          success: true,
          participants: existingParticipants,
        });

        console.log(`${displayName} joined ${meetingId}`);
      } catch (error) {
        console.error("Meeting join error:", error);

        callback?.({
          success: false,
          error: "Unable to join meeting",
        });
      }
    });

    // Leave a meeting
    socket.on("meeting:leave", async (callback) => {
      await leaveMeeting(socket);

      callback?.({ success: true });
    });

    // Handle disconnection
    socket.on("disconnecting", () => {
      const meetingId = socket.data.meetingId as string | undefined;

      if (meetingId) {
        socket.to(meetingId).emit("participant:left", {
          socketId: socket.id,
          displayName: socket.data.displayName ?? "Guest",
        });
      }
    });


    // Helper: verify that the target belongs to the same meeting
    function getMeetingTarget(
      targetSocketId: string,
      meetingId: string
    ) {
      const target = io.sockets.sockets.get(targetSocketId);

      if (!target || !target.rooms.has(meetingId)) {
        return null;
      }

      return target;
    }

    // WebRTC OFFER
    socket.on("webrtc:offer", (payload, callback) => {
      const meetingId = socket.data.meetingId as string | undefined;

      if (!meetingId || !payload?.targetSocketId || !payload?.offer) {
        callback?.({
          success: false,
          error: "Invalid offer request",
        });
        return;
      }

      const target = getMeetingTarget(
        payload.targetSocketId,
        meetingId
      );

      if (!target) {
        callback?.({
          success: false,
          error: "Participant not found in meeting",
        });
        return;
      }

      target.emit("webrtc:offer", {
        senderSocketId: socket.id,
        offer: payload.offer,
      });

      callback?.({ success: true });
    });

    // WebRTC ANSWER
    socket.on("webrtc:answer", (payload, callback) => {
      const meetingId = socket.data.meetingId as string | undefined;

      if (!meetingId || !payload?.targetSocketId || !payload?.answer) {
        callback?.({
          success: false,
          error: "Invalid answer request",
        });
        return;
      }

      const target = getMeetingTarget(
        payload.targetSocketId,
        meetingId
      );

      if (!target) {
        callback?.({
          success: false,
          error: "Participant not found in meeting",
        });
        return;
      }

      target.emit("webrtc:answer", {
        senderSocketId: socket.id,
        answer: payload.answer,
      });

      callback?.({ success: true });
    });

    // WEBRTC ICE CANDIDATE
    socket.on("webrtc:ice-candidate", (payload, callback) => {
      const meetingId = socket.data.meetingId as string | undefined;

      if (!meetingId || !payload?.targetSocketId || !payload?.candidate) {
        callback?.({
          success: false,
          error: "Invalid ICE candidate request",
        });
        return;
      }

      const target = getMeetingTarget(
        payload.targetSocketId,
        meetingId
      );

      if (!target) {
        callback?.({
          success: false,
          error: "Participant not found in meeting",
        });
        return;
      }

      target.emit("webrtc:ice-candidate", {
        senderSocketId: socket.id,
        candidate: payload.candidate,
      });

      callback?.({ success: true });
    });

    socket.on("disconnect", (reason) => {
      console.log("User disconnected:", socket.id, reason);
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`VeloMeet running at http://localhost:${port}`);
    console.log("Socket.IO initialized successfully");
  });
}

startServer().catch((error) => {
  console.error("Failed to start VeloMeet:", error);
  process.exit(1);
});
