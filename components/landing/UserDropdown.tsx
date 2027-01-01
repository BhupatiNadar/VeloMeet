
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface UserDropdownProps {
  user: {
    name?: string | null;
    email: string;
    image?: string | null;
  };
}

export default function UserDropdown({ user }: UserDropdownProps) {
  const router = useRouter();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const userInitial =
    user.name?.charAt(0).toUpperCase() ||
    user.email.charAt(0).toUpperCase() ||
    "U";

  const profileImage =
    user.image && !imageFailed ? user.image : "/User-logo.png";

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await authClient.signOut();

      setDropdownOpen(false);

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="relative">

      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        aria-expanded={dropdownOpen}
        aria-haspopup="menu"
        className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-3 transition hover:bg-white/10"
      >
        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-slate-700">
          <Image
            src={profileImage}
            alt={user.name || "User Profile"}
            width={36}
            height={36}
            unoptimized
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        </div>

        <span className="hidden text-sm font-medium text-white sm:block">
          {user.name?.split(" ")[0] || "My Account"}
        </span>

        <svg
          className={`h-4 w-4 text-slate-400 transition-transform ${
            dropdownOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m19 9-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown Content */}
      {dropdownOpen && (
        <>
          {/* Close dropdown when clicking outside */}
          <button
            type="button"
            aria-label="Close dropdown"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setDropdownOpen(false)}
          />

          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#101827] shadow-2xl"
          >
            {/* User Information */}
            <div className="border-b border-white/10 px-4 py-4">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "User"}
              </p>

              <p className="mt-1 truncate text-xs text-slate-400">
                {user.email}
              </p>
            </div>

            {/* Menu Options */}
            <div className="p-2">
              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>👤</span>
                My Profile
              </Link>

              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                <span>↪</span>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
