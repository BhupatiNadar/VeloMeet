
"use client";

import ParticipantVideo from "@/components/meeting/ParticipantVideo";

type Participant = {
  socketId: string;
  displayName: string;
};

type ParticipantGridProps = {
  participants: Participant[];
  localSocketId: string | undefined;
  localStream: MediaStream | null;
  remoteStreams: Record<string, MediaStream>;
  localDisplayName: string;
};

export default function ParticipantGrid({
  participants,
  localSocketId,
  localStream,
  remoteStreams,
  localDisplayName,
}: ParticipantGridProps) {
  const totalParticipants = participants.length;

  const gridColumns =
    totalParticipants <= 1
      ? "grid-cols-1"
      : totalParticipants <= 4
        ? "grid-cols-1 sm:grid-cols-2"
        : totalParticipants <= 6
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Participants
        </h2>

        <span className="text-sm text-gray-400">
          {totalParticipants} connected
        </span>
      </div>

      {totalParticipants === 0 ? (
        <div className="rounded-xl bg-gray-900 p-10 text-center text-gray-400">
          No participants yet.
        </div>
      ) : (
        <div className={`grid ${gridColumns} gap-4`}>
          {participants.map((participant) => {
            const isLocal =
              participant.socketId === localSocketId;

            return (
              <ParticipantVideo
                key={participant.socketId}
                stream={
                  isLocal
                    ? localStream
                    : remoteStreams[participant.socketId] ?? null
                }
                displayName={participant.displayName}
                isLocal={isLocal}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
