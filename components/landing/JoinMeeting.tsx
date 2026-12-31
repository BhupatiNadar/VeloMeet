
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function JoinMeeting() {
  const router = useRouter();
  const [meetingInput, setMeetingInput] = useState("");
  const [error, setError] = useState("");

  function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = meetingInput.trim();

    if (!value) {
      setError("Please enter a meeting ID or link.");
      return;
    }

    let meetingId = value;

    // Support pasted meeting URLs.
    if (/^https?:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        const segments = url.pathname.split("/").filter(Boolean);

        meetingId = segments[segments.length - 1] ?? "";
      } catch {
        setError("Please enter a valid meeting link.");
        return;
      }
    }

    // Only accept a safe meeting ID format.
    if (!/^[a-zA-Z0-9_-]{3,100}$/.test(meetingId)) {
      setError("Please enter a valid meeting ID.");
      return;
    }

    setError("");
    router.push(`/join/${encodeURIComponent(meetingId)}`);
  }

  return (
    <div className="glass-card w-full max-w-xl rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
          >
            <path d="M15 10l5-3v10l-5-3" />
            <rect x="3" y="6" width="12" height="12" rx="3" />
          </svg>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">
            Have a meeting invitation?
          </h3>
          <p className="text-xs text-slate-400">
            Join instantly. No account required.
          </p>
        </div>
      </div>

      <form onSubmit={handleJoin}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={meetingInput}
            onChange={(event) => {
              setMeetingInput(event.target.value);
              setError("");
            }}
            placeholder="Enter meeting ID or paste link"
            aria-label="Meeting ID or meeting link"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0b1223] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          />

          <button
            type="submit"
            className="gradient-button rounded-xl px-6 py-3 text-sm font-semibold text-white"
          >
            Join Meeting
            <span className="ml-2">→</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {error}
          </p>
        )}
      </form>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4 text-emerald-400"
        >
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        Secure connections. Simple meetings.
      </div>
    </div>
  );
}
