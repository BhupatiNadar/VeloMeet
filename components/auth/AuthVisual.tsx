import Link from "next/link";


type AuthVisualProps = {
  mode: "login" | "signup";
};

export default function AuthVisual({ mode }: AuthVisualProps) {

    const COPYRIGHT_YEAR = 2026;


  return (
    <section className="relative hidden min-h-full overflow-hidden rounded-3xl bg-[#0b1428] p-10 md:flex md:flex-col md:justify-between">
      <div className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[110px]" />
      <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-violet-600/20 blur-[110px]" />

      <div className="relative z-10">
        <Link href="/" className="text-2xl font-bold tracking-tight text-white">
          Velo<span className="text-blue-400">meet</span>
          <span className="text-blue-400">.</span>
        </Link>
      </div>

      <div className="relative z-10 max-w-lg">
        <div className="mb-6 flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
          <span className="text-sm text-slate-400">
            Video meetings, made simple
          </span>
        </div>

        <h1 className="text-4xl font-bold leading-tight text-white lg:text-5xl">
          {mode === "login"
            ? "Your conversations deserve a better space."
            : "Bring your team closer, wherever they are."}
        </h1>

        <p className="mt-5 text-base leading-7 text-slate-400">
          Connect, collaborate and share ideas with seamless video
          meetings designed for everyone.
        </p>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-xl">
              ✦
            </div>
            <div>
              <p className="font-semibold text-white">Meet without limits</p>
              <p className="mt-1 text-xs text-slate-400">
                Share ideas. Build connections. Get things done.
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-xs text-slate-500">
        © {COPYRIGHT_YEAR} Velomeet. All rights reserved.
      </p>
    </section>
  );
}
