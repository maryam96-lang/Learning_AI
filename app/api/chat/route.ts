import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
import { chatWithOpenRouter, Message } from "@/lib/openrouter";

const levelInstructions: Record<string, string> = {
  beginner:
    "The student is a BEGINNER. Use simple language, avoid jargon, give lots of examples, and break things down step by step.",
  intermediate:
    "The student is at an INTERMEDIATE level. You can use some technical terms but always explain them. Balance theory with practice.",
  advanced:
    "The student is ADVANCED. You can use technical terminology freely, go deep into concepts, and discuss edge cases and best practices.",
};

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as { messages: Message[] };
  const settings = getSettings();

  if (!settings.apiKey) {
    return NextResponse.json(
      { error: "API key not configured. Please set it in the Admin Panel." },
      { status: 400 }
    );
  }

  const systemMessage: Message = {
    role: "system",
    content: `${settings.systemPrompt}\n\n${levelInstructions[settings.level] ?? ""}`,
  };

  try {
    const stream = await chatWithOpenRouter(
      [systemMessage, ...messages],
      settings.apiKey,
      settings.model
    );

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
