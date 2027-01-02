
"use client";

import { useState } from "react";

type MeetingInviteProps = {
  meetingId: string;
};

export default function MeetingInvite({ meetingId }: MeetingInviteProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const meetingLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/meeting/${encodeURIComponent(meetingId)}`
      : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(meetingLink);
      setCopied(true);
      setError("");
    } catch {
      setError("Unable to copy the link. Please copy it manually.");
    }
  };

  const handleCopyMeetingId = async () => {
    try {
      await navigator.clipboard.writeText(meetingId);
      setCopied(true);
      setError("");
    } catch {
      setError("Unable to copy the meeting ID.");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join my VeloMeet meeting",
          text: `Join my VeloMeet meeting using this link:`,
          url: meetingLink,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError("Unable to share the meeting link.");
        }
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <section className="w-full rounded-xl border border-gray-700 bg-gray-900 p-4 space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">
          Invite Participants
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Share this meeting link with others.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-gray-300">Meeting ID</label>

        <div className="flex gap-2">
          <input
            readOnly
            value={meetingId}
            className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-white"
          />

          <button
            onClick={handleCopyMeetingId}
            className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-600"
          >
            Copy ID
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm text-gray-300">Meeting Link</label>

        <div className="flex gap-2">
          <input
            readOnly
            value={meetingLink}
            className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-white"
          />

          <button
            onClick={handleCopyLink}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>

      <button
        onClick={handleShare}
        className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-medium text-white hover:bg-emerald-700"
      >
        Share Meeting
      </button>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </section>
  );
}
