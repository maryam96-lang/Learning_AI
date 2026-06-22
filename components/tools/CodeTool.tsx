"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface Props {
  topic: string;
  language: string;
  description?: string;
  code: string;
  explanation?: string;
  keyPoints?: string[];
}

export default function CodeTool({ topic, language, description, code, explanation, keyPoints }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden mt-2">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700">
        <div>
          <span className="text-indigo-400 text-xs font-medium">{language}</span>
          <span className="text-gray-600 text-xs ml-2">— {topic}</span>
        </div>
        <button onClick={copy} className="text-gray-500 hover:text-gray-300 transition-colors p-1">
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      {description && <p className="text-gray-400 text-xs px-4 pt-3">{description}</p>}
      <pre className="overflow-x-auto p-4 text-sm text-gray-200 leading-relaxed">
        <code>{code}</code>
      </pre>
      {explanation && (
        <div className="px-4 pb-3 border-t border-gray-700 pt-3">
          <p className="text-gray-400 text-xs leading-relaxed">{explanation}</p>
        </div>
      )}
      {keyPoints && keyPoints.length > 0 && (
        <div className="px-4 pb-4 space-y-1">
          <p className="text-gray-500 text-xs font-medium mb-1">Key Points:</p>
          {keyPoints.map((pt, i) => (
            <div key={i} className="flex gap-2 text-xs text-gray-400">
              <span className="text-indigo-400">•</span>{pt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
