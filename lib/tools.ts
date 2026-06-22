import { getSettings } from "./settings";
import { avalaiCall } from "./avalai";

function extractJson<T>(text: string): T {
  const match =
    text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) ??
    text.match(/([\[{][\s\S]*[\]}])/);
  return JSON.parse(match ? match[1] : text) as T;
}

async function ai(prompt: string, system: string): Promise<string> {
  const settings = getSettings();
  return avalaiCall(
    [{ role: "system", content: system }, { role: "user", content: prompt }],
    settings.apiKey,
    settings.model
  );
}

// ─── Tool Definitions ────────────────────────────────────────────────────────

export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "generate_quiz",
      description: "Generate multiple-choice quiz questions to test the student on a programming topic.",
      parameters: {
        type: "object",
        properties: {
          topic: { type: "string", description: "The topic to quiz about" },
          count: { type: "number", description: "Number of questions (3-10)", default: 5 },
        },
        required: ["topic"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_code",
      description: "Generate a working code example or mini-project to illustrate a programming concept.",
      parameters: {
        type: "object",
        properties: {
          topic: { type: "string", description: "What to build or demonstrate" },
          language: { type: "string", description: "Programming language", default: "Python" },
          type: {
            type: "string",
            enum: ["example", "snippet", "project"],
            description: "Type of code",
            default: "example",
          },
        },
        required: ["topic"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "review_github_repo",
      description: "Fetch a public GitHub repository and provide an educational code review.",
      parameters: {
        type: "object",
        properties: {
          repoUrl: { type: "string", description: "Full GitHub URL e.g. https://github.com/user/repo" },
        },
        required: ["repoUrl"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_learning_roadmap",
      description: "Create a detailed, phased learning roadmap for a programming goal.",
      parameters: {
        type: "object",
        properties: {
          goal: { type: "string", description: "The learning goal e.g. Become a Backend Developer" },
          timeAvailable: { type: "string", description: "Available time e.g. 3 months", default: "3 months" },
        },
        required: ["goal"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_youtube",
      description: "Search YouTube for educational programming videos on a topic.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
          maxResults: { type: "number", description: "Number of results (3-8)", default: 5 },
        },
        required: ["query"],
      },
    },
  },
];

// ─── Tool Executors ───────────────────────────────────────────────────────────

export async function executeTool(
  name: string,
  args: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const settings = getSettings();

  switch (name) {
    case "generate_quiz": {
      const topic = args.topic as string;
      const count = (args.count as number) ?? 5;
      const raw = await ai(
        `Generate exactly ${count} multiple-choice quiz questions about "${topic}" for a ${settings.level} student.
Return ONLY a JSON array:
[{"question":"...","options":["A","B","C","D"],"correct":0,"explanation":"..."}]
"correct" is the 0-based index of the correct answer.`,
        "You are a quiz generator. Return valid JSON only, no extra text."
      );
      try {
        return { type: "quiz", topic, questions: extractJson(raw) };
      } catch {
        return { type: "quiz", topic, questions: [], error: "Parse failed" };
      }
    }

    case "generate_code": {
      const topic = args.topic as string;
      const language = (args.language as string) ?? "Python";
      const type = (args.type as string) ?? "example";
      const raw = await ai(
        `Generate a ${type} in ${language} about "${topic}" for a ${settings.level} student.
Return JSON: {"description":"...","code":"...","explanation":"...","keyPoints":["..."]}`,
        "You are a code generator. Return valid JSON only."
      );
      try {
        return { type: "code", topic, language, ...extractJson<object>(raw) };
      } catch {
        return { type: "code", topic, language, code: raw, description: topic, explanation: "", keyPoints: [] };
      }
    }

    case "review_github_repo": {
      const repoUrl = args.repoUrl as string;
      const match = repoUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/);
      if (!match) return { type: "github", error: "Invalid GitHub URL format." };
      const [, owner, repo] = match;

      const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
      if (settings.githubToken) headers.Authorization = `token ${settings.githubToken}`;

      const [repoRes, langRes, readmeRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers }),
        fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, { headers }),
        fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers }),
      ]);

      const repoData = repoRes.ok ? await repoRes.json() : {};
      const langData = langRes.ok ? await langRes.json() : {};
      const readmeRaw = readmeRes.ok ? await readmeRes.json() : {};
      const readme = readmeRaw.content
        ? Buffer.from(readmeRaw.content, "base64").toString("utf-8").slice(0, 2000)
        : "No README";

      const raw = await ai(
        `Review this GitHub repo for a ${settings.level} student:
Name: ${repoData.full_name ?? `${owner}/${repo}`}
Description: ${repoData.description ?? "none"}
Stars: ${repoData.stargazers_count ?? 0}, Forks: ${repoData.forks_count ?? 0}
Languages: ${Object.keys(langData).join(", ") || "unknown"}
README: ${readme}

Return JSON: {"summary":"...","strengths":["..."],"improvements":["..."],"learningPoints":["..."],"overallScore":8}`,
        "You are a senior developer doing an educational code review. Return valid JSON only."
      );

      try {
        return {
          type: "github",
          repoName: repoData.full_name ?? `${owner}/${repo}`,
          description: repoData.description ?? "",
          stars: repoData.stargazers_count ?? 0,
          forks: repoData.forks_count ?? 0,
          languages: Object.keys(langData),
          repoUrl,
          ...extractJson<object>(raw),
        };
      } catch {
        return { type: "github", repoName: `${owner}/${repo}`, repoUrl, error: "Review parse failed." };
      }
    }

    case "create_learning_roadmap": {
      const goal = args.goal as string;
      const timeAvailable = (args.timeAvailable as string) ?? "3 months";
      const raw = await ai(
        `Create a detailed learning roadmap for a ${settings.level} student who wants to: "${goal}"
Time available: ${timeAvailable}
Return JSON: {"goal":"...","totalDuration":"...","phases":[{"name":"...","duration":"...","topics":["..."],"projects":["..."],"resources":["..."]}]}
Include 3-5 phases. Be specific and practical.`,
        "You are a curriculum designer. Return valid JSON only."
      );
      try {
        return { type: "roadmap", ...extractJson<object>(raw) };
      } catch {
        return { type: "roadmap", goal, error: "Parse failed." };
      }
    }

    case "search_youtube": {
      const query = args.query as string;
      const maxResults = (args.maxResults as number) ?? 5;

      if (!settings.youtubeApiKey) {
        return { type: "youtube", error: "YouTube API key not set. Add it in the Admin Panel." };
      }

      const url = new URL("https://www.googleapis.com/youtube/v3/search");
      url.searchParams.set("part", "snippet");
      url.searchParams.set("q", `${query} programming tutorial`);
      url.searchParams.set("type", "video");
      url.searchParams.set("maxResults", String(maxResults));
      url.searchParams.set("key", settings.youtubeApiKey);
      url.searchParams.set("relevanceLanguage", "en");

      const res = await fetch(url.toString());
      if (!res.ok) return { type: "youtube", query, error: "YouTube API request failed." };
      const data = await res.json();
      const videos = (data.items ?? []).map((item: {
        id: { videoId: string };
        snippet: { title: string; channelTitle: string; description: string; thumbnails: { medium: { url: string } } };
      }) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        description: item.snippet.description.slice(0, 120),
        thumbnail: item.snippet.thumbnails?.medium?.url ?? "",
      }));
      return { type: "youtube", query, videos };
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}
