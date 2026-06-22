"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Send, ArrowLeft, Bot, User, Loader2, Trash2,
  BookOpen, Code2, GitBranch, Map, PlayCircle, BrainCircuit,
  ChevronDown, ChevronUp, Settings,
} from "lucide-react";
import QuizTool from "@/components/tools/QuizTool";
import CodeTool from "@/components/tools/CodeTool";
import RoadmapTool from "@/components/tools/RoadmapTool";
import GitHubTool from "@/components/tools/GitHubTool";
import YouTubeTool from "@/components/tools/YouTubeTool";

// ─── Types ────────────────────────────────────────────────────────────────────
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  toolResult?: Record<string, unknown>;
}

interface UserContext {
  favTechs: string[];
  currentRoadmap: string;
  studiedTopics: string[];
  conversationSummary: string;
}

const defaultContext: UserContext = {
  favTechs: [],
  currentRoadmap: "",
  studiedTopics: [],
  conversationSummary: "",
};

// ─── Markdown renderer ────────────────────────────────────────────────────────
function renderMarkdown(text: string): string {
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="code-block" data-lang="$1"><code>$2</code></pre>')
    .replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>')
    .replace(/^### (.+)$/gm, '<h3 class="md-h3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="md-h2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="md-h1">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^[-*] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]+?<\/li>)/g, '<ul class="md-ul">$1</ul>')
    .replace(/\n\n/g, '</p><p class="md-p">')
    .replace(/\n/g, "<br/>")
    .trim();
}

// ─── Tool Result Renderer ─────────────────────────────────────────────────────
function ToolResultCard({ result }: { result: Record<string, unknown> }) {
  if (!result) return null;
  const type = result.type as string;
  if (type === "quiz") return <QuizTool topic={result.topic as string} questions={(result.questions as []) ?? []} />;
  if (type === "code") return <CodeTool topic={result.topic as string} language={result.language as string} description={result.description as string} code={result.code as string} explanation={result.explanation as string} keyPoints={result.keyPoints as string[]} />;
  if (type === "roadmap") return <RoadmapTool goal={(result.goal as string) ?? ""} totalDuration={result.totalDuration as string} phases={(result.phases as []) ?? []} />;
  if (type === "github") return <GitHubTool repoName={result.repoName as string} description={result.description as string} stars={result.stars as number} forks={result.forks as number} languages={result.languages as string[]} repoUrl={result.repoUrl as string} summary={result.summary as string} strengths={result.strengths as string[]} improvements={result.improvements as string[]} learningPoints={result.learningPoints as string[]} overallScore={result.overallScore as number} error={result.error as string} />;
  if (type === "youtube") return <YouTubeTool query={result.query as string} videos={(result.videos as []) ?? []} error={result.error as string} />;
  return null;
}

// ─── Quick Prompts ────────────────────────────────────────────────────────────
const QUICK = [
  { icon: <Map className="w-5 h-5 text-indigo-400" />, label: "Learning Roadmap", prompt: "Create a learning roadmap for me. Ask what I want to learn." },
  { icon: <Code2 className="w-5 h-5 text-emerald-400" />, label: "Code Example", prompt: "Generate a code example. Ask me what topic and language." },
  { icon: <BrainCircuit className="w-5 h-5 text-violet-400" />, label: "Quiz Me", prompt: "Generate a quiz for me. Ask me what topic to test." },
  { icon: <GitBranch className="w-5 h-5 text-gray-400" />, label: "Review Repo", prompt: "Review a GitHub repository. Ask me for the URL." },
  { icon: <PlayCircle className="w-5 h-5 text-red-400" />, label: "Find Videos", prompt: "Find YouTube tutorials for me. Ask what topic." },
  { icon: <BookOpen className="w-5 h-5 text-yellow-400" />, label: "Explain Topic", prompt: "Explain a programming concept to me in depth. Ask me what to explain." },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [context, setContext] = useState<UserContext>(defaultContext);
  const [showContext, setShowContext] = useState(false);
  const [techInput, setTechInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user_context");
    if (saved) setContext(JSON.parse(saved));
  }, []);

  const saveContext = useCallback((ctx: UserContext) => {
    setContext(ctx);
    localStorage.setItem("user_context", JSON.stringify(ctx));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function extractToolResult(text: string): { clean: string; result: Record<string, unknown> | null } {
    const match = text.match(/\[TOOL_RESULT:(quiz|code|roadmap|github|youtube):(\{[\s\S]*\}|\[[\s\S]*\])\]/);
    if (!match) return { clean: text, result: null };
    try {
      return { clean: text.replace(match[0], "").trim(), result: JSON.parse(match[2]) };
    } catch {
      return { clean: text, result: null };
    }
  }

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    setLoading(true);
    setError("");

    const newMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(newMessages);

    // Update studied topics from context
    const apiMessages = newMessages.map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, userContext: context }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(data.error ?? "Request failed");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      setMessages([...newMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            // Handle tool call results embedded in content
            const delta = parsed.choices?.[0]?.delta?.content ?? "";
            assistantText += delta;

            // Check if message contains embedded tool JSON (from our agentic loop)
            // Parse tool_calls from delta if present
            const toolCall = parsed.choices?.[0]?.delta?.tool_calls;
            if (toolCall) {
              // Tool being called — show a loading indicator
              setMessages([...newMessages, { role: "assistant", content: "⚙️ Using tool..." }]);
            } else {
              setMessages([...newMessages, { role: "assistant", content: assistantText }]);
            }
          } catch { /* skip */ }
        }
      }

      // Final message — try to auto-update studied topics
      const finalMsg: ChatMessage = { role: "assistant", content: assistantText };
      setMessages([...newMessages, finalMsg]);

      // Auto-track studied topics from user message
      if (content.toLowerCase().includes("explain") || content.toLowerCase().includes("what is")) {
        const words = content.split(/\s+/).filter((w) => w.length > 3);
        const newTopics = [...new Set([...context.studiedTopics, ...words.slice(0, 3)])].slice(0, 20);
        saveContext({ ...context, studiedTopics: newTopics });
      }

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  function clearChat() {
    setMessages([]);
    setError("");
  }

  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors"><ArrowLeft className="w-5 h-5" /></Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-sm">AI Learning Assistant</h1>
              <p className="text-gray-600 text-xs">Powered by Avval AI</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowContext(!showContext)}
            className="text-gray-600 hover:text-indigo-400 transition-colors flex items-center gap-1 text-xs border border-gray-800 rounded-lg px-2 py-1">
            <Settings className="w-3 h-3" /> Context {showContext ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          {messages.length > 0 && (
            <button onClick={clearChat} className="text-gray-600 hover:text-red-400 transition-colors flex items-center gap-1 text-xs">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Context Panel */}
      {showContext && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-4 space-y-3">
          <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">User Context</p>
          <div>
            <label className="text-gray-500 text-xs block mb-1">Favorite Technologies</label>
            <div className="flex flex-wrap gap-1 mb-2">
              {context.favTechs.map((t) => (
                <span key={t} onClick={() => saveContext({ ...context, favTechs: context.favTechs.filter((x) => x !== t) })}
                  className="bg-indigo-900/40 text-indigo-300 text-xs px-2 py-0.5 rounded-full cursor-pointer hover:bg-red-900/40 hover:text-red-300 transition-colors">
                  {t} ×
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={techInput} onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && techInput.trim()) { saveContext({ ...context, favTechs: [...context.favTechs, techInput.trim()] }); setTechInput(""); } }}
                placeholder="Add tech (Enter)" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="text-gray-500 text-xs block mb-1">Current Learning Path</label>
            <input value={context.currentRoadmap} onChange={(e) => saveContext({ ...context, currentRoadmap: e.target.value })}
              placeholder="e.g. Backend Developer with Python"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500" />
          </div>
          {context.studiedTopics.length > 0 && (
            <div>
              <label className="text-gray-500 text-xs block mb-1">Studied Topics (auto-tracked)</label>
              <div className="flex flex-wrap gap-1">
                {context.studiedTopics.map((t) => (
                  <span key={t} className="bg-gray-800 text-gray-500 text-xs px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </div>
          )}
          <button onClick={() => saveContext(defaultContext)} className="text-red-500 hover:text-red-400 text-xs transition-colors">Reset Context</button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-4 mb-4 min-h-0">
        {messages.length === 0 && (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bot className="w-8 h-8 text-indigo-400" />
            </div>
            <h2 className="text-white font-semibold text-lg mb-1">دستیار آموزشی هوشمند</h2>
            <p className="text-gray-500 text-sm mb-6">برنامه‌نویسی رو با AI یاد بگیر</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-2xl mx-auto">
              {QUICK.map((q) => (
                <button key={q.label} onClick={() => sendMessage(q.prompt)}
                  className="bg-gray-900 border border-gray-800 hover:border-indigo-700 rounded-xl p-3 text-left transition-all">
                  <div className="mb-2">{q.icon}</div>
                  <span className="text-white text-xs font-medium">{q.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => {
          const { clean, result } = extractToolResult(msg.content);
          return (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={`max-w-[88%] ${msg.role === "user" ? "order-first" : ""}`}>
                {(clean || msg.role === "user") && (
                  <div className={`rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-900 border border-gray-800 text-gray-200"}`}>
                    {msg.role === "assistant" ? (
                      <div className="prose text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(clean || msg.content) }} />
                    ) : (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                )}
                {result && <ToolResultCard result={result} />}
                {!result && msg.role === "assistant" && msg.content && tryParseToolResult(msg.content) && (
                  <ToolResultCard result={tryParseToolResult(msg.content)!} />
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-gray-300" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl px-4 py-3 flex gap-1 items-center">
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0ms]" />
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:150ms]" />
              <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-xl px-4 py-3 text-sm">{error}</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-3 flex gap-3 items-end">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
          placeholder="سوال بپرس، کد بخواه، لینک GitHub بده، موضوع کوییز بگو..."
          rows={1} className="flex-1 bg-transparent text-white placeholder-gray-600 resize-none focus:outline-none text-sm leading-relaxed max-h-36" style={{ minHeight: "24px" }} />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors flex-shrink-0">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
      <p className="text-gray-700 text-xs text-center mt-1.5">Enter = ارسال &nbsp;|&nbsp; Shift+Enter = خط جدید</p>
    </div>
  );
}

function tryParseToolResult(content: string): Record<string, unknown> | null {
  try {
    const trimmed = content.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      if (parsed.type && ["quiz", "code", "roadmap", "github", "youtube"].includes(parsed.type)) {
        return parsed;
      }
    }
  } catch { /* nope */ }
  return null;
}
