// Avval AI (aval.ai) — OpenAI-compatible API client

export const AVALAI_BASE_URL = "https://api.avalai.ir/v1";

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function avalaiCall(
  messages: Message[],
  apiKey: string,
  model: string
): Promise<string> {
  const res = await fetch(`${AVALAI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages, stream: false }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Avval AI error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

export async function avalaiStream(
  messages: Message[],
  apiKey: string,
  model: string
): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(`${AVALAI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages, stream: true }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Avval AI error ${res.status}: ${err}`);
  }
  return res.body!;
}
