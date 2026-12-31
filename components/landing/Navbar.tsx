
import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <header className="relative z-20 border-b border-white/[0.06]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-10 w-10 overflow-hidden rounded-xl">
            <Image
              src="/logo.jpg"
              alt="Velomeet Logo"
              width={40}
              height={40}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>

          <span className="text-xl font-bold tracking-tight text-white">
            Velo<span className="text-blue-400">Meet</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <Link href="#features" className="transition hover:text-white">
            Features
          </Link>
          <Link href="#how-it-works" className="transition hover:text-white">
            How it works
          </Link>
          <Link href="#about" className="transition hover:text-white">
            About
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-lg px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white sm:block"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="gradient-button rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
          >
            Get Started
          </Link>
        </div>

      </nav>
    </header>
  );
}
