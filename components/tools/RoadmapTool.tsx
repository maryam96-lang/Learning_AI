interface Phase {
  name: string;
  duration: string;
  topics: string[];
  projects?: string[];
  resources?: string[];
}

interface Props {
  goal: string;
  totalDuration?: string;
  phases: Phase[];
}

const phaseColors = [
  "border-indigo-500 bg-indigo-900/20",
  "border-violet-500 bg-violet-900/20",
  "border-emerald-500 bg-emerald-900/20",
  "border-yellow-500 bg-yellow-900/20",
  "border-orange-500 bg-orange-900/20",
];

const dotColors = ["bg-indigo-500", "bg-violet-500", "bg-emerald-500", "bg-yellow-500", "bg-orange-500"];

export default function RoadmapTool({ goal, totalDuration, phases }: Props) {
  return (
    <div className="mt-2 space-y-1">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-4 mb-3">
        <p className="text-white font-semibold">🗺️ {goal}</p>
        {totalDuration && <p className="text-gray-500 text-xs mt-1">Total: {totalDuration}</p>}
      </div>
      <div className="relative pl-4">
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-700" />
        {phases.map((phase, i) => (
          <div key={i} className="relative mb-4">
            <div className={`absolute left-0 top-4 w-4 h-4 rounded-full border-2 ${dotColors[i % dotColors.length]} border-gray-800 z-10`} />
            <div className={`ml-8 border rounded-xl p-4 ${phaseColors[i % phaseColors.length]}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium text-sm">Phase {i + 1}: {phase.name}</span>
                <span className="text-gray-500 text-xs">{phase.duration}</span>
              </div>
              {phase.topics.length > 0 && (
                <div className="mb-2">
                  <p className="text-gray-500 text-xs mb-1">Topics:</p>
                  <div className="flex flex-wrap gap-1">
                    {phase.topics.map((t, ti) => (
                      <span key={ti} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {phase.projects && phase.projects.length > 0 && (
                <div className="mb-2">
                  <p className="text-gray-500 text-xs mb-1">Projects:</p>
                  {phase.projects.map((p, pi) => (
                    <p key={pi} className="text-gray-400 text-xs">▸ {p}</p>
                  ))}
                </div>
              )}
              {phase.resources && phase.resources.length > 0 && (
                <div>
                  <p className="text-gray-500 text-xs mb-1">Resources:</p>
                  {phase.resources.map((r, ri) => (
                    <p key={ri} className="text-gray-400 text-xs">📚 {r}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
