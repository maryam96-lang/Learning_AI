import { Star, GitFork, ExternalLink } from "lucide-react";

interface Props {
  repoName: string;
  description?: string;
  stars?: number;
  forks?: number;
  languages?: string[];
  repoUrl: string;
  summary?: string;
  strengths?: string[];
  improvements?: string[];
  learningPoints?: string[];
  overallScore?: number;
  error?: string;
}

export default function GitHubTool({ repoName, description, stars, forks, languages, repoUrl, summary, strengths, improvements, learningPoints, overallScore, error }: Props) {
  if (error) return (
    <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mt-2 text-red-300 text-sm">{error}</div>
  );
  const score = overallScore ?? 7;
  const scoreColor = score >= 8 ? "text-emerald-400" : score >= 6 ? "text-yellow-400" : "text-red-400";
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden mt-2">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-start justify-between gap-2">
          <div>
            <a href={repoUrl} target="_blank" rel="noreferrer" className="text-indigo-400 font-semibold hover:underline flex items-center gap-1">
              {repoName} <ExternalLink className="w-3 h-3" />
            </a>
            {description && <p className="text-gray-400 text-xs mt-1">{description}</p>}
          </div>
          <div className={`text-2xl font-bold ${scoreColor}`}>{score}/10</div>
        </div>
        <div className="flex gap-4 mt-2">
          {stars !== undefined && <span className="text-gray-500 text-xs flex items-center gap-1"><Star className="w-3 h-3" />{stars}</span>}
          {forks !== undefined && <span className="text-gray-500 text-xs flex items-center gap-1"><GitFork className="w-3 h-3" />{forks}</span>}
          {languages && languages.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {languages.map((l) => <span key={l} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">{l}</span>)}
            </div>
          )}
        </div>
      </div>
      <div className="p-4 space-y-3">
        {summary && <p className="text-gray-300 text-sm leading-relaxed">{summary}</p>}
        {strengths && strengths.length > 0 && (
          <div>
            <p className="text-emerald-400 text-xs font-medium mb-1">✓ Strengths</p>
            {strengths.map((s, i) => <p key={i} className="text-gray-400 text-xs">• {s}</p>)}
          </div>
        )}
        {improvements && improvements.length > 0 && (
          <div>
            <p className="text-yellow-400 text-xs font-medium mb-1">⚡ Improvements</p>
            {improvements.map((s, i) => <p key={i} className="text-gray-400 text-xs">• {s}</p>)}
          </div>
        )}
        {learningPoints && learningPoints.length > 0 && (
          <div>
            <p className="text-indigo-400 text-xs font-medium mb-1">📚 Learning Points</p>
            {learningPoints.map((s, i) => <p key={i} className="text-gray-400 text-xs">• {s}</p>)}
          </div>
        )}
      </div>
    </div>
  );
}
