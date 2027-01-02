
import { Suspense } from "react";
import WebRTCMeetingTest from "@/components/meeting/WebRTCMeetingTest";

type MeetingPageProps = {
  params: Promise<{
    meetingId: string;
  }>;
};

async function MeetingContent({ params }: MeetingPageProps) {
  const { meetingId } = await params;

  return <WebRTCMeetingTest meetingId={meetingId} />;
}

export default function MeetingPage({ params }: MeetingPageProps) {
  return (
    <main className="min-h-screen">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
            Loading meeting...
          </div>
        }
      >
        <MeetingContent params={params} />
      </Suspense>
    </main>
  );
}
