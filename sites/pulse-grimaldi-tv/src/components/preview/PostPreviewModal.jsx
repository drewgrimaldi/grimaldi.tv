import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Eye, Twitter, Facebook, Send, ShieldAlert } from 'lucide-react';
import { XPreviewCard } from './XPreviewCard';
import { FBPreviewCard } from './FBPreviewCard';
import { BskyPreviewCard } from './BskyPreviewCard';
import { PLATFORM_LIMITS } from '../../lib/utils';

export const PostPreviewModal = ({ isOpen, onClose, content, media, targets, accounts, onDispatchNow }) => {
  const [activeTab, setActiveTab] = useState(targets && targets.length > 0 ? targets[0] : 'twitter');

  const tabs = [
    { key: 'twitter', name: 'X (Twitter)', icon: Twitter, color: 'text-pulse-twitter', limit: PLATFORM_LIMITS.twitter },
    { key: 'facebook_page', name: 'Facebook Page', icon: Facebook, color: 'text-pulse-facebook', limit: PLATFORM_LIMITS.facebook_page },
    { key: 'facebook_profile', name: 'Facebook Profile', icon: Facebook, color: 'text-blue-400', limit: PLATFORM_LIMITS.facebook_profile },
    { key: 'bluesky', name: 'Bluesky', icon: Send, color: 'text-pulse-bluesky', limit: PLATFORM_LIMITS.bluesky },
  ];

  const currentLength = (content || '').length;
  const currentTabInfo = tabs.find(t => t.key === activeTab) || tabs[0];
  const isOverLimit = currentLength > currentTabInfo.limit;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Live Multi-Platform Preview" icon={Eye} maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Platform Selection Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-deck-card rounded-xl border border-deck-border">
          {tabs.map(tab => {
            const isSelected = activeTab === tab.key;
            const isTarget = targets.includes(tab.key);
            const TabIcon = tab.icon;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-deck-header text-white border border-deck-border shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <TabIcon className={`w-4 h-4 ${tab.color}`} />
                <span>{tab.name}</span>
                {isTarget && (
                  <span className="w-2 h-2 rounded-full bg-pulse-emerald" title="Target selected in composer" />
                )}
              </button>
            );
          })}
        </div>

        {/* Character Limit Alert */}
        {isOverLimit && (
          <div className="flex items-center gap-3 p-3.5 bg-red-950/40 border border-pulse-red/50 rounded-xl text-red-300 text-xs">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-pulse-red" />
            <div>
              <span className="font-bold">Character Limit Exceeded:</span> Your post has {currentLength} characters, which exceeds {currentTabInfo.name}'s limit of {currentTabInfo.limit} chars. Please shorten it before dispatching.
            </div>
          </div>
        )}

        {/* Center Preview Viewport */}
        <div className="flex flex-col items-center justify-center p-6 bg-[#07080c] border border-deck-border rounded-2xl min-h-[350px]">
          {activeTab === 'twitter' && (
            <XPreviewCard content={content} media={media} account={accounts?.twitter} />
          )}
          {activeTab === 'facebook_page' && (
            <FBPreviewCard content={content} media={media} account={accounts?.facebook_page} isPage={true} />
          )}
          {activeTab === 'facebook_profile' && (
            <FBPreviewCard content={content} media={media} account={accounts?.facebook_profile} isPage={false} />
          )}
          {activeTab === 'bluesky' && (
            <BskyPreviewCard content={content} media={media} account={accounts?.bluesky} />
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-deck-border">
          <div className="text-xs text-gray-400">
            Selected Targets: <span className="text-white font-mono font-semibold">{targets.join(', ') || 'None'}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl transition-colors"
            >
              Back to Composer
            </button>
            <button
              onClick={() => {
                onClose();
                if (onDispatchNow) onDispatchNow();
              }}
              disabled={isOverLimit || targets.length === 0}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-pulse-red hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-glow-red transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Confirm & Dispatch</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
