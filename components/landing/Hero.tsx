import Image from "next/image";
import Link from "next/link";
import JoinMeeting from "./JoinMeeting";

export default function Hero() {
  return (
    <section className="hero-glow grid-pattern relative overflow-hidden">
      {/* Background Image */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/HeroBackground.png"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-[#080f1e]/75" />
      </div>

      {/* Background Glow */}
      <div className="pointer-events-none absolute -right-24 top-10 h-60 w-60 rounded-full bg-blue-600/10 blur-[90px]" />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-7 px-5 py-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:py-11">

        {/* Left Content */}
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-blue-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            A better way to connect
          </div>

          <h1 className="max-w-2xl text-4xl leading-[1.1] font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Bring everyone
            <br />
            <span className="gradient-text">together.</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-6 text-slate-400 sm:text-base">
            Meaningful conversations start here. Experience seamless video
            meetings, collaborate in real time, and connect with anyone,
            anywhere.
          </p>

          {/* Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="gradient-button inline-flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-semibold text-white"
            >
              Start a meeting
              <span>→</span>
            </Link>

            <Link
              href="#features"
              className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/25 hover:bg-white/5 hover:text-white"
            >
              Explore features
            </Link>
          </div>

          {/* Join Meeting */}
          <div className="mt-6">
            <JoinMeeting />
          </div>

          {/* Benefits */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              No downloads required
            </span>

            <span className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              Join as a guest
            </span>

            <span className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              Simple and secure
            </span>
          </div>
        </div>

        {/* Right: Team Meeting Interface */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-5 rounded-full bg-blue-600/10 blur-[60px]" />

          <div className="glass-card float-animation relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-blue-950/40">
            <Image
              src="/HeroTeamMeetingInterface.png"
              alt="VeloMeet team meeting interface preview"
              width={1200}
              height={900}
              priority
              sizes="(max-width: 768px) 100vw, 448px"
              className="h-auto w-full object-contain"
            />
          </div>

          <div className="absolute -bottom-5 -right-2 -z-10 h-24 w-24 rounded-full bg-indigo-600/20 blur-3xl" />
        </div>

      </div>
    </section>
  );
}