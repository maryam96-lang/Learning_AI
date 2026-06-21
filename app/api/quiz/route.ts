import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export async function POST(req: NextRequest) {
  const { topic, count = 5 } = await req.json();
  const settings = getSettings();

  if (!settings.apiKey) {
    return NextResponse.json(
      { error: "API key not configured." },
      { status: 400 }
    );
  }

  const prompt = `Generate exactly ${count} multiple-choice quiz questions about "${topic}" for a ${settings.level} level student.

Return ONLY a valid JSON array with this exact structure, no extra text:
[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0,
    "explanation": "Why this answer is correct"
  }
]

The "correct" field is the 0-based index of the correct option.`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://learning-ai.app",
      "X-Title": "Learning AI Assistant",
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        {
          role: "system",
          content: `${settings.systemPrompt} Always respond with valid JSON only.`,
        },
        { role: "user", content: prompt },
      ],
      stream: false,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    return NextResponse.json(
      { error: `OpenRouter error: ${response.status} - ${err}` },
      { status: 500 }
    );
  }

  const data = await response.json();
  const content: string = data.choices?.[0]?.message?.content ?? "[]";

  // Extract JSON from possible markdown code block
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
    ?? content.match(/(\[[\s\S]*\])/);
  const jsonStr = jsonMatch ? jsonMatch[1] : content;

  try {
    const questions: QuizQuestion[] = JSON.parse(jsonStr);
    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse quiz questions from AI response." },
      { status: 500 }
    );
  }
}
