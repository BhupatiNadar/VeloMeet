
"use client";

import { useState } from "react";
import { useSocket } from "@/hooks/useSocket";

export default function SocketTest() {
  const { socket, isConnected } = useSocket();

  const [response, setResponse] = useState("");

  const testConnection = () => {
    socket.emit("test:ping", "Hello from VeloMeet!", (data: unknown) => {
      console.log(data);
    });

    socket.once("test:pong", (data: { message: string }) => {
      setResponse(data.message);
    });
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold">Socket.IO Test</h2>

      <p>
        Status:{" "}
        <span className={isConnected ? "text-green-500" : "text-red-500"}>
          {isConnected ? "Connected" : "Disconnected"}
        </span>
      </p>

      <button
        onClick={testConnection}
        disabled={!isConnected}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Test Socket Connection
      </button>

      {response && <p>Server response: {response}</p>}
    </div>
  );
}
