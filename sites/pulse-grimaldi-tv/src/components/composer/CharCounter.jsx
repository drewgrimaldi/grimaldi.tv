import React from 'react';
import { PLATFORM_LIMITS } from '../../lib/utils';
import { Twitter, Send } from 'lucide-react';

export const CharCounter = ({ text, selectedTargets }) => {
  const length = (text || '').length;

  const renderMeter = (platformKey, name, limit, icon) => {
    const remaining = limit - length;
    const percentage = Math.min(100, Math.round((length / limit) * 100));
    const isClose = remaining <= 20 && remaining >= 0;
    const isOver = remaining < 0;

    let ringColor = '#10b981'; // emerald
    let textColor = 'text-gray-400';

    if (isOver) {
      ringColor = '#ff2d55';
      textColor = 'text-pulse-red font-bold';
    } else if (isClose) {
      ringColor = '#f59e0b';
      textColor = 'text-amber-400 font-bold';
    }

    return (
      <div
        key={platformKey}
        className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs ${
          isOver
            ? 'bg-red-950/40 border-pulse-red/50'
            : 'bg-deck-card/80 border-deck-border'
        }`}
      >
        <span className="text-gray-400">{name}:</span>
        <span className={`font-mono text-xs ${textColor}`}>
          {isOver ? `+${Math.abs(remaining)}` : remaining}
        </span>
        {/* Mini circular progress indicator */}
        <div className="relative w-4 h-4 flex items-center justify-center">
          <svg className="w-4 h-4 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={ringColor}
              strokeWidth="4"
              strokeDasharray={`${(percentage * 88) / 100} 88`}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {selectedTargets.includes('twitter') &&
        renderMeter('twitter', 'X Limit', PLATFORM_LIMITS.twitter)}
      {selectedTargets.includes('bluesky') &&
        renderMeter('bluesky', 'Bluesky', PLATFORM_LIMITS.bluesky)}
      {selectedTargets.includes('facebook_page') && (
        <div className="px-2.5 py-1 rounded-lg bg-deck-card/80 border border-deck-border text-gray-400 text-xs font-mono">
          FB: {length} chars
        </div>
      )}
    </div>
  );
};
