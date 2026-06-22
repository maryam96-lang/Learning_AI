import { getSettings } from "@/lib/settings";
import { TOOL_DEFINITIONS, executeTool } from "@/lib/tools";
import { AVALAI_BASE_URL } from "@/lib/avalai";

export const maxDuration = 60;

const LEVEL_INSTRUCTIONS: Record<string, string> = {
  beginner:
    "STUDENT LEVEL: BEGINNER — Use very simple language, avoid jargon, use analogies, provide step-by-step code with comments.",
  intermediate:
    "STUDENT LEVEL: INTERMEDIATE — Use technical terms but explain them. Show best practices and common patterns.",
  advanced:
    "STUDENT LEVEL: ADVANCED — Use technical terminology freely. Discuss edge cases, performance, architecture, design patterns.",
};

export async function POST(req: Request) {
  const { messages, userContext } = await req.json();
  const settings = getSettings();

  if (!settings.apiKey) {
    return Response.json({ error: "API key not set. Go to /admin." }, { status: 400 });
  }

  // Build system prompt with context
  const contextBlock = userContext
    ? [
        userContext.favTechs?.length ? `Favorite technologies: ${userContext.favTechs.join(", ")}` : "",
        userContext.currentRoadmap ? `Current learning path: ${userContext.currentRoadmap}` : "",
        userContext.studiedTopics?.length ? `Topics already studied: ${userContext.studiedTopics.join(", ")}` : "",
        userContext.conversationSummary ? `\nPrevious conversation summary:\n${userContext.conversationSummary}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const systemPrompt = [
    settings.systemPrompt,
    LEVEL_INSTRUCTIONS[settings.level],
    contextBlock ? `USER PROFILE:\n${contextBlock}` : "",
    "Use tools proactively: offer quizzes, generate code examples, review GitHub repos, build roadmaps, find YouTube videos when relevant.",
  ]
    .filter(Boolean)
    .join("\n\n");

  // Conversation summary middleware: summarize if messages > 12
  let processedMessages = messages;
  if (messages.length > 12) {
    try {
      const summaryRes = await fetch(`${AVALAI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            { role: "system", content: "Summarize this programming tutoring conversation in 3-4 sentences. Keep key topics, questions, and what was taught." },
            ...messages.slice(0, messages.length - 4),
          ],
          stream: false,
        }),
      });
      if (summaryRes.ok) {
        const s = await summaryRes.json();
        const summary = s.choices?.[0]?.message?.content ?? "";
        processedMessages = [
          { role: "user", content: `[Conversation summary: ${summary}]` },
          { role: "assistant", content: "Understood, I have the context from our previous conversation." },
          ...messages.slice(-4),
        ];
      }
    } catch {
      // fallback: use last 8 messages
      processedMessages = messages.slice(-8);
    }
  }

  // Agentic loop: support multi-step tool calling
  const allMessages = [{ role: "system", content: systemPrompt }, ...processedMessages];
  const MAX_STEPS = 5;

  for (let step = 0; step < MAX_STEPS; step++) {
    const body = JSON.stringify({
      model: settings.model,
      messages: allMessages,
      tools: TOOL_DEFINITIONS,
      tool_choice: "auto",
      stream: step === MAX_STEPS - 1 ? true : false, // stream only on last step
    });

    const res = await fetch(`${AVALAI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json" },
      body,
    });

    if (!res.ok) {
      const err = await res.text();
      return Response.json({ error: `Avval AI error: ${err}` }, { status: 502 });
    }

    // Non-streaming step: check for tool calls
    if (step < MAX_STEPS - 1) {
      const data = await res.json();
      const choice = data.choices?.[0];
      const msg = choice?.message;

      // No tool calls → stream the response in the next iteration
      if (!msg?.tool_calls || msg.tool_calls.length === 0) {
        // Re-run as streaming
        const streamRes = await fetch(`${AVALAI_BASE_URL}/chat/completions`, {
          method: "POST",
          headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: settings.model,
            messages: allMessages,
            tools: TOOL_DEFINITIONS,
            tool_choice: "auto",
            stream: true,
          }),
        });
        return new Response(streamRes.body, {
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
        });
      }

      // Execute all tool calls
      allMessages.push({ role: "assistant", content: null, tool_calls: msg.tool_calls } as never);

      for (const tc of msg.tool_calls) {
        let toolArgs: Record<string, unknown> = {};
        try { toolArgs = JSON.parse(tc.function.arguments); } catch { /* empty */ }

        const result = await executeTool(tc.function.name, toolArgs);

        allMessages.push({
          role: "tool",
          tool_call_id: tc.id,
          content: JSON.stringify(result),
        } as never);
      }
      continue;
    }

    // Final streaming step
    return new Response(res.body, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
    });
  }

  return Response.json({ error: "Max steps reached" }, { status: 500 });
}
