import React from 'react';
import { MessageCircle, Repeat2, Heart, Bookmark, Share, CheckCircle2 } from 'lucide-react';

export const XPreviewCard = ({ content, media = [], account }) => {
  const handle = account?.handle || '@GrimaldiTV';
  const name = account?.name || 'Dennis Grimaldi TV';
  const avatar = account?.avatar || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80';

  // Format text to highlight links, hashtags, and mentions
  const renderFormattedContent = (text) => {
    if (!text) return <span className="text-gray-500 italic">No content yet...</span>;
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#') || part.startsWith('@') || part.startsWith('http://') || part.startsWith('https://')) {
        return (
          <span key={index} className="text-pulse-twitter font-medium hover:underline cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="bg-black border border-gray-800 rounded-2xl p-4 text-white max-w-lg w-full font-sans shadow-xl">
      {/* Top Author Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={name}
            className="w-10 h-10 rounded-full object-cover border border-gray-700"
          />
          <div>
            <div className="flex items-center gap-1.5 leading-tight">
              <span className="font-bold text-sm text-gray-100 hover:underline">{name}</span>
              <CheckCircle2 className="w-4 h-4 fill-pulse-twitter text-black" />
            </div>
            <span className="text-xs text-gray-400 font-mono">{handle} · Just now</span>
          </div>
        </div>
        {/* X Logo Icon */}
        <div className="text-gray-400">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      </div>

      {/* Tweet Body */}
      <div className="mt-3 text-sm text-gray-100 whitespace-pre-wrap leading-relaxed">
        {renderFormattedContent(content)}
      </div>

      {/* Media Attachments */}
      {media && media.length > 0 && (
        <div className="mt-3 rounded-xl overflow-hidden border border-gray-800 bg-gray-900">
          {media.length === 1 ? (
            <img
              src={media[0]}
              alt="Media"
              className="w-full max-h-72 object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-1 max-h-72 overflow-hidden">
              {media.slice(0, 4).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Media ${i}`}
                  className="w-full h-36 object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* X Action Buttons */}
      <div className="flex items-center justify-between text-gray-500 mt-4 pt-3 border-t border-gray-800/80 px-2 text-xs">
        <div className="flex items-center gap-1.5 hover:text-pulse-twitter transition-colors cursor-pointer">
          <MessageCircle className="w-4 h-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors cursor-pointer">
          <Repeat2 className="w-4 h-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1.5 hover:text-pink-500 transition-colors cursor-pointer">
          <Heart className="w-4 h-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1.5 hover:text-pulse-twitter transition-colors cursor-pointer">
          <Bookmark className="w-4 h-4" />
        </div>
        <div className="flex items-center gap-1.5 hover:text-pulse-twitter transition-colors cursor-pointer">
          <Share className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};
