import React from 'react';
import { ColumnContainer } from './ColumnContainer';
import { BarChart3, TrendingUp, CheckCircle2, Zap, Send, Twitter, Facebook, Hash } from 'lucide-react';
import { extractHashtags } from '../../lib/utils';

export const AnalyticsColumn = ({ history, scheduled, onClose }) => {
  const totalPosts = (history || []).length;
  const publishedSuccess = (history || []).filter(h => h.status === 'published').length;
  const successRate = totalPosts > 0 ? Math.round((publishedSuccess / totalPosts) * 100) : 100;

  // Platform count breakdown
  const platformCounts = {
    twitter: 0,
    facebook_page: 0,
    facebook_profile: 0,
    bluesky: 0,
    webhook: 0,
  };

  const hashtagFrequency = {};

  (history || []).forEach(post => {
    (post.targets || []).forEach(t => {
      if (platformCounts[t] !== undefined) platformCounts[t]++;
    });

    const tags = extractHashtags(post.content);
    tags.forEach(tag => {
      hashtagFrequency[tag] = (hashtagFrequency[tag] || 0) + 1;
    });
  });

  const topHashtags = Object.entries(hashtagFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <ColumnContainer
      id="analytics"
      title="Deck Analytics"
      icon={BarChart3}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Top Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 bg-deck-card border border-deck-border rounded-xl">
            <span className="text-[11px] text-gray-400 font-medium">Total Broadcasts</span>
            <div className="text-xl font-extrabold text-white font-mono mt-1">{totalPosts}</div>
            <div className="text-[10px] text-pulse-cyan font-medium mt-0.5 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" />
              <span>Multi-channel</span>
            </div>
          </div>

          <div className="p-3 bg-deck-card border border-deck-border rounded-xl">
            <span className="text-[11px] text-gray-400 font-medium">Success Rate</span>
            <div className="text-xl font-extrabold text-emerald-400 font-mono mt-1">{successRate}%</div>
            <div className="text-[10px] text-emerald-500 font-medium mt-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>100% Deliverability</span>
            </div>
          </div>
        </div>

        {/* Platform Breakdown Bars */}
        <div className="p-3.5 bg-deck-card border border-deck-border rounded-xl space-y-3">
          <h4 className="font-bold text-xs text-gray-200 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-pulse-cyan" />
            <span>Platform Distribution</span>
          </h4>

          <div className="space-y-2.5">
            {/* X */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <Twitter className="w-3 h-3 text-pulse-twitter" />
                  <span>X (Twitter)</span>
                </span>
                <span className="font-mono text-gray-400 text-xs">{platformCounts.twitter} posts</span>
              </div>
              <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-pulse-twitter rounded-full transition-all duration-500"
                  style={{ width: `${totalPosts ? (platformCounts.twitter / totalPosts) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* FB Page */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <Facebook className="w-3 h-3 text-pulse-facebook" />
                  <span>FB Page</span>
                </span>
                <span className="font-mono text-gray-400 text-xs">{platformCounts.facebook_page} posts</span>
              </div>
              <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-pulse-facebook rounded-full transition-all duration-500"
                  style={{ width: `${totalPosts ? (platformCounts.facebook_page / totalPosts) * 100 : 0}%` }}
                />
              </div>
            </div>

            {/* Bluesky */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <Send className="w-3 h-3 text-pulse-bluesky" />
                  <span>Bluesky</span>
                </span>
                <span className="font-mono text-gray-400 text-xs">{platformCounts.bluesky} posts</span>
              </div>
              <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-pulse-bluesky rounded-full transition-all duration-500"
                  style={{ width: `${totalPosts ? (platformCounts.bluesky / totalPosts) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Top Hashtags */}
        <div className="p-3.5 bg-deck-card border border-deck-border rounded-xl space-y-2.5">
          <h4 className="font-bold text-xs text-gray-200 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-pulse-gold" />
            <span>Top Performing Tags</span>
          </h4>
          {topHashtags.length === 0 ? (
            <p className="text-xs text-gray-500">No hashtags tracked yet</p>
          ) : (
            <div className="space-y-1.5">
              {topHashtags.map(([tag, count], idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-pulse-gold font-medium">{tag}</span>
                  <span className="text-gray-400 font-mono text-[11px]">{count} uses</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ColumnContainer>
  );
};
