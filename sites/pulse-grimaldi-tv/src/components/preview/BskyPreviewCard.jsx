import React from 'react';
import { MessageSquare, Repeat, Heart, MoreHorizontal } from 'lucide-react';

export const BskyPreviewCard = ({ content, media = [], account }) => {
  const handle = account?.handle || 'grimalditv.bsky.social';
  const name = account?.name || 'Dennis Grimaldi TV';
  const avatar = account?.avatar || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80';

  const renderFormattedContent = (text) => {
    if (!text) return <span className="text-gray-500 italic">No content yet...</span>;
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#') || part.startsWith('@') || part.startsWith('http://') || part.startsWith('https://')) {
        return (
          <span key={index} className="text-pulse-bluesky font-medium hover:underline cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="bg-[#161e2e] border border-[#233047] rounded-2xl p-4 text-white max-w-lg w-full font-sans shadow-xl">
      {/* Author */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={name}
            className="w-10 h-10 rounded-full object-cover border border-blue-500/30"
          />
          <div>
            <div className="font-bold text-sm text-gray-100">{name}</div>
            <div className="text-xs text-gray-400 font-mono">@{handle} · now</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Bluesky Butterfly / Logo Badge */}
          <span className="bg-pulse-bluesky/20 text-pulse-bluesky border border-pulse-bluesky/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
            Bluesky
          </span>
          <MoreHorizontal className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Body */}
      <div className="mt-3 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
        {renderFormattedContent(content)}
      </div>

      {/* Media */}
      {media && media.length > 0 && (
        <div className="mt-3 rounded-xl overflow-hidden border border-[#233047]">
          <img
            src={media[0]}
            alt="Bluesky Media"
            className="w-full max-h-72 object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between text-gray-400 mt-4 pt-3 border-t border-[#233047] px-2 text-xs">
        <div className="flex items-center gap-1.5 hover:text-pulse-bluesky cursor-pointer">
          <MessageSquare className="w-4 h-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1.5 hover:text-emerald-400 cursor-pointer">
          <Repeat className="w-4 h-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1.5 hover:text-pink-500 cursor-pointer">
          <Heart className="w-4 h-4" />
          <span>0</span>
        </div>
      </div>
    </div>
  );
};
