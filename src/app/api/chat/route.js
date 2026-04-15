import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";


async function callLocalLLM(messages) {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3",
      messages,
      stream: false,
    }),
  });

  const data = await response.json();
  return data.message.content;
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const userMessage = body.message;

  if (!userMessage)
    return NextResponse.json({ error: "No message" }, { status: 400 });

  // Save user message
  await prisma.chatMessage.create({
    data: {
      userId,
      role: "user",
      content: userMessage,
    },
  });

  // Load chat history
  const history = await prisma.chatMessage.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    take: 10,
  });

  const messages = [
    {
      role: "system",
      content:
        "You are Sherry, a helpful and thoughtful health assistant helping users understand their blood pressure and daily health logs.",
    },
    ...history.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  const aiReply = await callLocalLLM(messages);

  await prisma.chatMessage.create({
    data: {
      userId,
      role: "assistant",
      content: aiReply,
    },
  });

  return NextResponse.json({ reply: aiReply });
}