import React, { useState } from 'react';
import { ColumnContainer } from './ColumnContainer';
import { Radio, Twitter, Facebook, Send, ExternalLink, Heart, MessageCircle, Repeat } from 'lucide-react';
import { formatDate } from '../../lib/utils';

export const FeedStreamColumn = ({ history, onClose }) => {
  const [platformFilter, setPlatformFilter] = useState('all');
  const [filterText, setFilterText] = useState('');

  const sampleStreamItems = [
    {
      id: 'stream_01',
      platform: 'twitter',
      author: 'Dennis Grimaldi TV',
      handle: '@GrimaldiTV',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      content: '🚨 TONIGHT: Fight card breakdown & live betting analysis! Don\'t miss out on grimaldi.tv 🔥 #GrimaldiTV #CombatSports',
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      likes: 42,
      reposts: 12,
      replies: 7,
    },
    {
      id: 'stream_02',
      platform: 'facebook_page',
      author: 'Dennis Grimaldi TV Page',
      handle: 'Dennis Grimaldi TV',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      content: 'New schedule is up for all upcoming live streams this week! Check the full board at studio.grimaldi.tv 📺',
      timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      likes: 68,
      comments: 14,
      shares: 9,
    },
    {
      id: 'stream_03',
      platform: 'bluesky',
      author: 'Dennis Grimaldi TV',
      handle: 'grimalditv.bsky.social',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
      content: 'Welcome to the new Pulse Command Deck! Streaming live on the decentralized web 🦋',
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      likes: 29,
      reposts: 8,
      replies: 3,
    },
  ];

  const filteredItems = sampleStreamItems.filter(item => {
    const matchesPlatform = platformFilter === 'all' || item.platform === platformFilter;
    const matchesText = item.content.toLowerCase().includes(filterText.toLowerCase()) ||
                        item.author.toLowerCase().includes(filterText.toLowerCase());
    return matchesPlatform && matchesText;
  });

  return (
    <ColumnContainer
      id="stream"
      title="Multi-Feed Stream"
      icon={Radio}
      count={filteredItems.length}
      onClose={onClose}
      onSearchChange={setFilterText}
      searchPlaceholder="Filter stream..."
      headerAction={
        <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-deck-border">
          <button
            type="button"
            onClick={() => setPlatformFilter('all')}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
              platformFilter === 'all' ? 'bg-pulse-red text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setPlatformFilter('twitter')}
            className={`p-1 rounded transition-colors ${
              platformFilter === 'twitter' ? 'bg-pulse-twitter/30 text-pulse-twitter' : 'text-gray-400 hover:text-white'
            }`}
            title="X Only"
          >
            <Twitter className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setPlatformFilter('facebook_page')}
            className={`p-1 rounded transition-colors ${
              platformFilter === 'facebook_page' ? 'bg-pulse-facebook/30 text-pulse-facebook' : 'text-gray-400 hover:text-white'
            }`}
            title="Facebook Only"
          >
            <Facebook className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setPlatformFilter('bluesky')}
            className={`p-1 rounded transition-colors ${
              platformFilter === 'bluesky' ? 'bg-pulse-bluesky/30 text-pulse-bluesky' : 'text-gray-400 hover:text-white'
            }`}
            title="Bluesky Only"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {filteredItems.map(item => {
          let platformColor = 'text-pulse-twitter';
          let PlatformIcon = Twitter;
          if (item.platform === 'facebook_page') {
            platformColor = 'text-pulse-facebook';
            PlatformIcon = Facebook;
          } else if (item.platform === 'bluesky') {
            platformColor = 'text-pulse-bluesky';
            PlatformIcon = Send;
          }

          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-deck-card border border-deck-border hover:border-deck-active transition-all space-y-2 shadow-md"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={item.avatar}
                    alt={item.author}
                    className="w-7 h-7 rounded-full object-cover border border-deck-border"
                  />
                  <div>
                    <div className="font-bold text-xs text-white leading-tight">{item.author}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{item.handle}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <PlatformIcon className={`w-3.5 h-3.5 ${platformColor}`} />
                  <span className="text-[10px] text-gray-500 font-mono">{formatDate(item.timestamp)}</span>
                </div>
              </div>

              {/* Body */}
              <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-wrap">
                {item.content}
              </p>

              {/* Engagement Stats */}
              <div className="flex items-center gap-4 text-[11px] text-gray-500 pt-1.5 border-t border-deck-border/40 font-mono">
                <div className="flex items-center gap-1 hover:text-pink-500 cursor-pointer">
                  <Heart className="w-3 h-3" />
                  <span>{item.likes}</span>
                </div>
                <div className="flex items-center gap-1 hover:text-pulse-cyan cursor-pointer">
                  <Repeat className="w-3 h-3" />
                  <span>{item.reposts || item.shares || 0}</span>
                </div>
                <div className="flex items-center gap-1 hover:text-gray-300 cursor-pointer">
                  <MessageCircle className="w-3 h-3" />
                  <span>{item.replies || item.comments || 0}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ColumnContainer>
  );
};
