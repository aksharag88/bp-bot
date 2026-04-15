"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (!res.ok) {
      setError("Invalid credentials.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="flex items-center justify-center px-4">

      {/* Login Card */}
      <div className="w-full max-w-md rounded-3xl bg-white/25 backdrop-blur-xl border border-white/30 p-10 shadow-2xl">
        <h1 className="mb-6 text-3xl font-semibold text-zinc-900 text-center">
          Welcome to your BP Tracker!
        </h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            className="rounded-xl bg-white/40 border border-white/30 px-4 py-3 outline-none focus:ring-2 focus:ring-white/50"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="rounded-xl bg-white/40 border border-white/30 px-4 py-3 outline-none focus:ring-2 focus:ring-white/50"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="text-sm text-red-200 text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-xl bg-black/80 py-3 text-white font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}