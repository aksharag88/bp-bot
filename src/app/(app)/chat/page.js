"use client";

import { useState } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.reply },
    ]);

    setInput("");
    setLoading(false);
  }

  return (
    <main className="min-h-screen px-6 py-8">
      <div className="mx-auto max-w-3xl flex flex-col gap-6">
        <h1 className="text-3xl font-semibold">Ask Sherry</h1>

        <div className="border rounded-xl p-4 h-[500px] overflow-y-auto bg-white space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl max-w-[80%] ${
                m.role === "user"
                  ? "bg-blue-100 ml-auto"
                  : "bg-gray-100"
              }`}
            >
              {m.content}
            </div>
          ))}

          {loading && <div className="text-sm text-gray-400">Typing...</div>}
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your BP..."
            className="flex-1 border rounded-xl px-4 py-2"
          />
          <button
            onClick={sendMessage}
            className="border rounded-xl px-4 py-2"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}