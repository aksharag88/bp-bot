"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const linkStyle = (path) =>
    `px-4 py-2 rounded-xl transition ${
      pathname === path
        ? "bg-black text-white"
        : "text-zinc-800 hover:bg-white/40"
    }`;

  return (
    <nav className="w-full flex justify-center gap-6 p-4">
      <Link href="/dashboard" className={linkStyle("/dashboard")}>
        Dashboard
      </Link>

      <Link href="/daily" className={linkStyle("/daily")}>
        Daily Log
      </Link>

      <Link href="/chat" className={linkStyle("/chat")}>
        Ask Sherry
      </Link>
    </nav>
  );
}