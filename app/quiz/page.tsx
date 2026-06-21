"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BrainCircuit, Play, CheckCircle, XCircle, RotateCcw, Loader2, ChevronRight } from "lucide-react";

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

type QuizState = "setup" | "playing" | "done";

const TOPICS = ["JavaScript", "Python", "React", "Machine Learning", "Data Structures", "SQL", "CSS", "TypeScript"];

export default function QuizPage() {
  const [state, setState] = useState<QuizState>("setup");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startQuiz() {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, count }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate quiz");
      setQuestions(data.questions);
      setAnswers(new Array(data.questions.length).fill(null));
      setCurrent(0);
      setSelected(null);
      setState("playing");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = idx;
      return next;
    });
  }

  function nextQuestion() {
    if (current + 1 >= questions.length) {
      setState("done");
    } else {
      setCurrent((c) => c + 1);
      setSelected(answers[current + 1]);
    }
  }

  function prevQuestion() {
    if (current > 0) {
      setCurrent((c) => c - 1);
      setSelected(answers[current - 1]);
    }
  }

  function restart() {
    setState("setup");
    setQuestions([]);
    setAnswers([]);
    setCurrent(0);
    setSelected(null);
    setError("");
  }

  const score = answers.filter((a, i) => a === questions[i]?.correct).length;

  if (state === "setup") {
    return (
      <div className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center">
              <BrainCircuit className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-white font-semibold">AI Quiz Generator</h1>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          <h2 className="text-white text-xl font-bold mb-2">Generate a Quiz</h2>
          <p className="text-gray-500 text-sm mb-6">Enter any topic and get an AI-generated multiple choice quiz.</p>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm mb-4">{error}</div>
          )}

          <div className="mb-5">
            <label className="block text-gray-400 text-sm mb-2">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && startQuiz()}
              placeholder="e.g. JavaScript Promises, Python decorators..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500 transition-colors"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {TOPICS.map((t) => (
                <button key={t} onClick={() => setTopic(t)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    topic === t
                      ? "border-violet-500 bg-violet-900/30 text-violet-300"
                      : "border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-400"
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-400 text-sm mb-2">Number of Questions</label>
            <div className="flex gap-2">
              {[3, 5, 10, 15].map((n) => (
                <button key={n} onClick={() => setCount(n)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    count === n
                      ? "border-violet-500 bg-violet-900/30 text-violet-300"
                      : "border-gray-700 text-gray-500 hover:border-gray-600"
                  }`}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button onClick={startQuiz} disabled={!topic.trim() || loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {loading ? "Generating Quiz..." : "Start Quiz"}
          </button>
        </div>
      </div>
    );
  }

  if (state === "done") {
    const pct = Math.round((score / questions.length) * 100);
    const gradeColor = pct >= 80 ? "text-emerald-400" : pct >= 60 ? "text-yellow-400" : "text-red-400";
    return (
      <div className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-white font-semibold">Quiz Results</h1>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center mb-6">
          <div className={`text-6xl font-bold mb-2 ${gradeColor}`}>{pct}%</div>
          <p className="text-gray-400 text-lg">{score} / {questions.length} correct</p>
          <p className="text-gray-600 text-sm mt-1">{topic}</p>
          <button onClick={restart}
            className="mt-6 bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 mx-auto transition-colors">
            <RotateCcw className="w-4 h-4" /> Try Again
          </button>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const userAnswer = answers[i];
            const correct = q.correct;
            const isCorrect = userAnswer === correct;
            return (
              <div key={i} className={`bg-gray-900 border rounded-xl p-5 ${isCorrect ? "border-emerald-800" : "border-red-800"}`}>
                <div className="flex gap-2 items-start mb-3">
                  {isCorrect
                    ? <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    : <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
                  <p className="text-white text-sm font-medium">{q.question}</p>
                </div>
                <div className="space-y-1.5 ml-7 mb-3">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className={`text-xs px-3 py-1.5 rounded-lg ${
                      oi === correct
                        ? "bg-emerald-900/40 text-emerald-300 border border-emerald-700"
                        : oi === userAnswer && !isCorrect
                          ? "bg-red-900/40 text-red-300 border border-red-700"
                          : "text-gray-500"
                    }`}>
                      {oi === correct && "✓ "}{oi === userAnswer && !isCorrect && "✗ "}{opt}
                    </div>
                  ))}
                </div>
                <p className="text-gray-500 text-xs ml-7 leading-relaxed">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Playing state
  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;
  return (
    <div className="min-h-screen px-4 py-8 max-w-2xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={restart} className="text-gray-600 hover:text-gray-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-white font-semibold text-sm">{topic}</span>
        </div>
        <span className="text-gray-500 text-sm">{current + 1} / {questions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-800 rounded-full h-1.5 mb-8">
        <div className="bg-violet-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      {/* Question */}
      <div className="flex-1">
        <h2 className="text-white text-xl font-semibold mb-6 leading-relaxed">{q.question}</h2>
        <div className="space-y-3">
          {q.options.map((opt, i) => {
            let cls = "bg-gray-900 border border-gray-700 text-gray-300 hover:border-violet-600 hover:text-white";
            if (selected !== null) {
              if (i === q.correct) cls = "bg-emerald-900/30 border border-emerald-500 text-emerald-300";
              else if (i === selected && i !== q.correct) cls = "bg-red-900/30 border border-red-500 text-red-300";
              else cls = "bg-gray-900 border border-gray-700 text-gray-600";
            }
            return (
              <button key={i} onClick={() => selectAnswer(i)} disabled={selected !== null}
                className={`w-full text-left rounded-xl px-5 py-4 text-sm transition-all ${cls} disabled:cursor-default`}>
                <span className="font-mono text-xs mr-3 opacity-50">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className={`mt-4 rounded-xl px-4 py-3 text-sm ${
            selected === q.correct
              ? "bg-emerald-900/20 border border-emerald-800 text-emerald-300"
              : "bg-red-900/20 border border-red-800 text-red-300"
          }`}>
            <strong>{selected === q.correct ? "Correct! " : "Incorrect. "}</strong>
            {q.explanation}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-8">
        <button onClick={prevQuestion} disabled={current === 0}
          className="flex-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-gray-300 py-3 rounded-xl font-medium text-sm transition-colors">
          Previous
        </button>
        <button
          onClick={nextQuestion}
          disabled={selected === null}
          className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors">
          {current + 1 === questions.length ? "Finish Quiz" : "Next"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
