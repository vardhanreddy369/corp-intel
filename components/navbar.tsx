"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("user_email");
    if (token && email) {
      setUserEmail(email);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user_email");
    setUserEmail(null);
    router.push("/");
  }

  return (
    <nav
      style={{
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
      className="sticky top-0 z-50 bg-black/40 px-6 py-3"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span
            className="text-xl font-bold tracking-tight"
            style={{
              background: "linear-gradient(135deg, #da7756 0%, #f0a882 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Corp Intel
          </span>
        </Link>

        {/* Center links */}
        <div className="flex items-center gap-6">
          <Link
            href="/search"
            className="text-sm text-white/70 transition-colors hover:text-white"
          >
            Search
          </Link>
          {userEmail && (
            <Link
              href="/dashboard"
              className="text-sm text-white/70 transition-colors hover:text-white"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Right: auth */}
        <div className="flex items-center gap-4">
          {userEmail ? (
            <>
              <span className="text-sm text-white/50">{userEmail}</span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-white/70 transition-colors hover:border-white/30 hover:text-white"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="rounded-md px-4 py-1.5 text-sm font-medium text-white transition-colors"
              style={{
                background: "linear-gradient(135deg, #da7756 0%, #c4604a 100%)",
              }}
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
