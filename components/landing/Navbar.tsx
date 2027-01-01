
"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "@/lib/auth-client";
import UserDropdown from "./UserDropdown"

export default function Navbar() {
  const { data: session, isPending } = useSession();

  const user = session?.user;

  return (
    <header className="relative z-20 border-b border-white/[0.06]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.jpg"
            alt="Velomeet Logo"
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-xl object-cover"
          />

          <span className="text-xl font-bold tracking-tight text-white">
            Velo<span className="text-blue-400">Meet</span>
          </span>
        </Link>

        {/* Navigation Links */}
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

        {/* Authentication Section */}
        <div className="flex items-center gap-3">

          {isPending ? (
            <div className="h-10 w-10 animate-pulse rounded-full bg-slate-700" />
          ) : user ? (

            <UserDropdown user={user} />

          ) : (

            <>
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
            </>

          )}

        </div>
      </nav>
    </header>
  );
}
