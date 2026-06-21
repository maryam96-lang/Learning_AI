export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function chatWithOpenRouter(
  messages: Message[],
  apiKey: string,
  model: string
): Promise<ReadableStream<Uint8Array>> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://learning-ai.app",
      "X-Title": "Learning AI Assistant",
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenRouter error: ${response.status} - ${err}`);
  }

  return response.body!;
}
