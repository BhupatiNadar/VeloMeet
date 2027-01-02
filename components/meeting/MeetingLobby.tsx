
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MeetingLobby() {
  const router = useRouter();

  const [meetingId, setMeetingId] = useState("");
  const [error, setError] = useState("");

  // Create a new meeting
  const handleCreateMeeting = () => {
    const newMeetingId = crypto.randomUUID()
      .replaceAll("-", "")
      .slice(0, 12);

    router.push(`/meeting/${newMeetingId}`);
  };

  // Join an existing meeting
  const handleJoinMeeting = () => {
    const trimmedMeetingId = meetingId.trim();

    if (!trimmedMeetingId) {
      setError("Please enter a meeting ID.");
      return;
    }

    setError("");
    router.push(`/meeting/${encodeURIComponent(trimmedMeetingId)}`);
  };

  return (
    <section className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-8">

        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Video meetings made simple.
          </h1>

          <p className="text-gray-400">
            Create a meeting or join your team with a meeting ID.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Create Meeting */}
          <div className="rounded-2xl border border-gray-700 bg-gray-900 p-6 space-y-5">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center">
              <span className="text-2xl">📹</span>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                New Meeting
              </h2>

              <p className="text-sm text-gray-400 mt-2">
                Start an instant video meeting and invite others.
              </p>
            </div>

            <button
              onClick={handleCreateMeeting}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 transition"
            >
              Create Meeting
            </button>
          </div>

          {/* Join Meeting */}
          <div className="rounded-2xl border border-gray-700 bg-gray-900 p-6 space-y-5">
            <div className="w-12 h-12 rounded-xl bg-emerald-600/20 flex items-center justify-center">
              <span className="text-2xl">🔗</span>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">
                Join Meeting
              </h2>

              <p className="text-sm text-gray-400 mt-2">
                Enter a meeting ID to join an existing meeting.
              </p>
            </div>

            <input
              type="text"
              value={meetingId}
              onChange={(event) => {
                setMeetingId(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleJoinMeeting();
                }
              }}
              placeholder="Enter meeting ID"
              className="w-full rounded-xl bg-gray-800 border border-gray-700 text-white px-4 py-3 outline-none focus:border-blue-500"
            />

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              onClick={handleJoinMeeting}
              className="w-full rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 transition"
            >
              Join Meeting
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
