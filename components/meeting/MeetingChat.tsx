
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket";

type ChatMessage = {
  id: string;
  meetingId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
};

type ChatResponse = {
  success: boolean;
  error?: string;
};

type MeetingChatProps = {
  isJoined: boolean;
};

export default function MeetingChat({ isJoined }: MeetingChatProps) {
  const { socket, isConnected } = useSocket();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const handleNewMessage = (newMessage: ChatMessage) => {
      setMessages((previous) => {
        if (previous.some((item) => item.id === newMessage.id)) {
          return previous;
        }

        return [...previous, newMessage];
      });
    };

    socket.on("meeting:chat:message", handleNewMessage);

    return () => {
      socket.off("meeting:chat:message", handleNewMessage);
    };
  }, [socket]);

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = message.trim();

    if (!content || !isJoined || !isConnected) return;

    setError("");

    socket.emit(
      "meeting:chat:send",
      { content },
      (response: ChatResponse) => {
        if (!response.success) {
          setError(response.error ?? "Message could not be sent.");
          return;
        }

        setMessage("");
      }
    );
  };

  return (
    <div className="flex flex-col h-[450px] w-full max-w-md border rounded-xl overflow-hidden bg-white text-gray-900">

      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-bold">Meeting Chat</h2>
        <p className="text-sm text-gray-500">
          {isJoined ? "Connected to meeting" : "Join a meeting to chat"}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">

        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm">
            No messages yet. Start the conversation!
          </p>
        )}

        {messages.map((item) => {
          const isMe = item.senderId === socket.id;

          return (
            <div
              key={item.id}
              className={`flex flex-col ${
                isMe ? "items-end" : "items-start"
              }`}
            >
              <span className="text-xs text-gray-500 mb-1">
                {isMe ? "You" : item.senderName}
              </span>

              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm break-words ${
                  isMe
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                {item.content}
              </div>

              <span className="text-[10px] text-gray-400 mt-1">
                {new Date(item.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Message input */}
      <form onSubmit={sendMessage} className="p-3 border-t">

        {error && (
          <p className="text-red-500 text-xs mb-2">{error}</p>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type a message..."
            maxLength={1000}
            disabled={!isJoined || !isConnected}
            className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!isJoined || !isConnected || !message.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
