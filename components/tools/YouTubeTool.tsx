import { PlayCircle } from "lucide-react";

interface Video {
  videoId: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnail: string;
}

interface Props {
  query?: string;
  videos?: Video[];
  error?: string;
}

export default function YouTubeTool({ query, videos, error }: Props) {
  if (error) return (
    <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mt-2 text-red-300 text-sm">{error}</div>
  );
  if (!videos?.length) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2 text-red-400 text-xs font-medium">
        <PlayCircle className="w-4 h-4" />
        YouTube results for "{query}"
      </div>
      {videos.map((v) => (
        <a key={v.videoId} href={`https://www.youtube.com/watch?v=${v.videoId}`}
          target="_blank" rel="noreferrer"
          className="flex gap-3 bg-gray-800 border border-gray-700 hover:border-red-700 rounded-xl p-3 transition-all group">
          {v.thumbnail && (
            <img src={v.thumbnail} alt={v.title}
              className="w-24 h-16 object-cover rounded-lg flex-shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-white text-xs font-medium leading-snug group-hover:text-red-300 transition-colors line-clamp-2">{v.title}</p>
            <p className="text-gray-500 text-xs mt-1">{v.channelTitle}</p>
            <p className="text-gray-600 text-xs mt-0.5 line-clamp-1">{v.description}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
