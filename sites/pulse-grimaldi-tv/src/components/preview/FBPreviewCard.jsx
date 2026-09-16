import React from 'react';
import { ThumbsUp, MessageSquare, Share2, Globe, MoreHorizontal } from 'lucide-react';

export const FBPreviewCard = ({ content, media = [], account, isPage = true }) => {
  const name = account?.name || (isPage ? 'Dennis Grimaldi TV' : 'Dennis Grimaldi');
  const avatar = account?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

  const renderFormattedContent = (text) => {
    if (!text) return <span className="text-gray-500 italic">No content yet...</span>;
    const parts = text.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#') || part.startsWith('http://') || part.startsWith('https://')) {
        return (
          <span key={index} className="text-blue-400 font-medium hover:underline cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="bg-[#242526] border border-[#3a3b3c] rounded-xl text-[#e4e6eb] max-w-lg w-full font-sans shadow-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5">
        <div className="flex items-center gap-3">
          <img
            src={avatar}
            alt={name}
            className="w-10 h-10 rounded-full object-cover border border-[#3a3b3c]"
          />
          <div>
            <div className="flex items-center gap-1.5 leading-tight">
              <span className="font-semibold text-sm hover:underline cursor-pointer text-white">{name}</span>
              {isPage && (
                <span className="bg-blue-600/20 text-blue-400 text-[10px] px-1.5 py-0.5 rounded font-medium border border-blue-500/30">
                  PAGE
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-[#b0b3b8] mt-0.5">
              <span>Just now</span>
              <span>·</span>
              <Globe className="w-3 h-3" />
            </div>
          </div>
        </div>
        <button className="text-[#b0b3b8] hover:text-white p-1 rounded-full hover:bg-[#3a3b3c]">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Text */}
      <div className="px-3.5 pb-3 text-sm whitespace-pre-wrap leading-relaxed">
        {renderFormattedContent(content)}
      </div>

      {/* Media */}
      {media && media.length > 0 && (
        <div className="border-t border-b border-[#3a3b3c] bg-black">
          {media.length === 1 ? (
            <img
              src={media[0]}
              alt="Facebook Media"
              className="w-full max-h-80 object-cover"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-0.5">
              {media.slice(0, 4).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`FB Media ${i}`}
                  className="w-full h-40 object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reactions Bar */}
      <div className="px-3.5 py-2 flex items-center justify-between text-xs text-[#b0b3b8] border-b border-[#3a3b3c]">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[10px] text-white">
            👍
          </div>
          <span>0</span>
        </div>
        <div className="flex items-center gap-3">
          <span>0 comments</span>
          <span>0 shares</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 p-1 text-[#b0b3b8] text-xs font-semibold">
        <button className="flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-[#3a3b3c] hover:text-white transition-colors">
          <ThumbsUp className="w-4 h-4" />
          <span>Like</span>
        </button>
        <button className="flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-[#3a3b3c] hover:text-white transition-colors">
          <MessageSquare className="w-4 h-4" />
          <span>Comment</span>
        </button>
        <button className="flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-[#3a3b3c] hover:text-white transition-colors">
          <Share2 className="w-4 h-4" />
          <span>Share</span>
        </button>
      </div>
    </div>
  );
};
