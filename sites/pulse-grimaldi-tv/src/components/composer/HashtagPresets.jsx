import React, { useState } from 'react';
import { Hash, Plus, Sparkles, Tv } from 'lucide-react';
import { HASHTAG_PRESETS } from '../../lib/mockData';

export const HashtagPresets = ({ onInsertTag, onAppendSignature }) => {
  const [customTag, setCustomTag] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (customTag.trim()) {
      const formatted = customTag.startsWith('#') ? customTag.trim() : `#${customTag.trim()}`;
      onInsertTag(formatted);
      setCustomTag('');
      setShowInput(false);
    }
  };

  return (
    <div className="space-y-2 pt-1 border-t border-deck-border/60">
      <div className="flex items-center justify-between text-[11px] text-gray-400 font-semibold">
        <span className="flex items-center gap-1">
          <Hash className="w-3.5 h-3.5 text-pulse-gold" />
          <span>Quick Tags & Signatures</span>
        </span>
        <button
          type="button"
          onClick={onAppendSignature}
          className="flex items-center gap-1 text-pulse-red hover:underline text-[11px] font-semibold"
        >
          <Tv className="w-3 h-3" />
          <span>+ Grimaldi.tv Signature</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 items-center">
        {HASHTAG_PRESETS.map((preset, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onInsertTag(preset.tag)}
            className="px-2 py-1 rounded-md bg-deck-card hover:bg-deck-hover border border-deck-border/80 text-[11px] font-medium text-gray-300 hover:text-pulse-gold hover:border-pulse-gold/40 transition-colors"
          >
            {preset.label}
          </button>
        ))}

        {showInput ? (
          <form onSubmit={handleAddCustom} className="inline-flex items-center gap-1">
            <input
              type="text"
              placeholder="Tag..."
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              className="w-20 bg-black/50 border border-deck-border rounded px-2 py-0.5 text-xs text-white focus:outline-none focus:border-pulse-gold"
              autoFocus
            />
            <button
              type="submit"
              className="p-1 bg-pulse-gold text-black font-bold rounded text-xs"
            >
              +
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowInput(true)}
            className="px-2 py-1 rounded-md bg-black/40 hover:bg-white/10 border border-dashed border-gray-700 text-[11px] text-gray-400 hover:text-white transition-colors"
          >
            + Custom Tag
          </button>
        )}
      </div>
    </div>
  );
};
