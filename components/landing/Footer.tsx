
import Link from "next/link";

export default function Footer() {

  const COPYRIGHT_YEAR = 2026;


  return (
    <footer id="about" className="border-t border-white/[0.07] bg-[#070c18]">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">

          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  className="h-6 w-6"
                >
                  <rect x="3" y="6" width="12" height="12" rx="3" />
                  <path d="m15 10 6-4v12l-6-4" />
                </svg>
              </div>

              <span className="text-xl font-bold text-white">
                Velo<span className="text-blue-400">Meet</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">
              Bringing people closer through seamless video meetings and
              meaningful collaboration.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Explore</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-500">
              <Link href="#features" className="hover:text-white">Features</Link>
              <Link href="#how-it-works" className="hover:text-white">How it works</Link>
              <Link href="/signup" className="hover:text-white">Get started</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Account</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-500">
              <Link href="/login" className="hover:text-white">Login</Link>
              <Link href="/signup" className="hover:text-white">Sign up</Link>
            </div>
          </div>

        </div>

        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-7 text-xs text-slate-600 sm:flex-row">
          <p>© {COPYRIGHT_YEAR} VeloMeet. All rights reserved.</p>
          <p>Connect. Collaborate. Communicate.</p>
        </div>

      </div>
    </footer>
  );
}
