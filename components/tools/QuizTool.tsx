"use client";
import { useState } from "react";
import { CheckCircle, XCircle, RotateCcw } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface Props {
  topic: string;
  questions: Question[];
}

export default function QuizTool({ topic, questions }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);

  if (!questions.length) return null;

  const q = questions[current];
  const selected = answers[current];
  const score = answers.filter((a, i) => a === questions[i]?.correct).length;
  const pct = Math.round((score / questions.length) * 100);

  function select(i: number) {
    if (selected !== null) return;
    const next = [...answers];
    next[current] = i;
    setAnswers(next);
  }

  function reset() {
    setAnswers(new Array(questions.length).fill(null));
    setCurrent(0);
    setDone(false);
  }

  if (done) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 mt-2">
        <div className="text-center mb-4">
          <div className={`text-4xl font-bold ${pct >= 70 ? "text-emerald-400" : "text-red-400"}`}>{pct}%</div>
          <p className="text-gray-400 text-sm mt-1">{score}/{questions.length} correct on "{topic}"</p>
        </div>
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className={`rounded-xl p-3 border text-sm ${answers[i] === q.correct ? "border-emerald-700 bg-emerald-900/20" : "border-red-700 bg-red-900/20"}`}>
              <div className="flex gap-2 items-start mb-1">
                {answers[i] === q.correct ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />}
                <span className="text-gray-200">{q.question}</span>
              </div>
              <p className="text-gray-500 text-xs ml-6">{q.explanation}</p>
            </div>
          ))}
        </div>
        <button onClick={reset} className="mt-4 w-full bg-violet-700 hover:bg-violet-600 text-white py-2 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors">
          <RotateCcw className="w-3 h-3" /> Retry Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 mt-2">
      <div className="flex items-center justify-between mb-3">
        <span className="text-violet-400 text-xs font-medium">Quiz: {topic}</span>
        <span className="text-gray-500 text-xs">{current + 1}/{questions.length}</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-1 mb-4">
        <div className="bg-violet-500 h-1 rounded-full transition-all" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
      </div>
      <p className="text-white font-medium mb-4 text-sm leading-relaxed">{q.question}</p>
      <div className="space-y-2 mb-4">
        {q.options.map((opt, i) => {
          let cls = "border-gray-600 text-gray-300 hover:border-violet-500";
          if (selected !== null) {
            if (i === q.correct) cls = "border-emerald-500 bg-emerald-900/30 text-emerald-300";
            else if (i === selected) cls = "border-red-500 bg-red-900/30 text-red-300";
            else cls = "border-gray-700 text-gray-600";
          }
          return (
            <button key={i} onClick={() => select(i)} disabled={selected !== null}
              className={`w-full text-left px-3 py-2.5 rounded-lg border text-sm transition-all disabled:cursor-default ${cls}`}>
              <span className="font-mono text-xs opacity-50 mr-2">{String.fromCharCode(65 + i)}.</span>{opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className={`text-xs rounded-lg px-3 py-2 mb-3 ${selected === q.correct ? "bg-emerald-900/20 text-emerald-300" : "bg-red-900/20 text-red-300"}`}>
          <strong>{selected === q.correct ? "Correct! " : "Incorrect. "}</strong>{q.explanation}
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={() => { setCurrent((c) => c - 1); }} disabled={current === 0}
          className="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-30 text-gray-300 py-2 rounded-lg text-sm transition-colors">Previous</button>
        <button onClick={() => { if (current + 1 >= questions.length) setDone(true); else setCurrent((c) => c + 1); }}
          disabled={selected === null}
          className="flex-1 bg-violet-700 hover:bg-violet-600 disabled:opacity-40 text-white py-2 rounded-lg text-sm transition-colors">
          {current + 1 === questions.length ? "See Results" : "Next"}
        </button>
      </div>
    </div>
  );
}
