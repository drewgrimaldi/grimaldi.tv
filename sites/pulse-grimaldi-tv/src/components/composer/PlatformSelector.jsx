import React from 'react';
import { Twitter, Facebook, Send, Webhook, Check } from 'lucide-react';

export const PlatformSelector = ({ selectedTargets, onToggleTarget, accounts }) => {
  const platforms = [
    {
      key: 'twitter',
      name: 'X (Twitter)',
      icon: Twitter,
      activeColor: 'bg-pulse-twitter/20 border-pulse-twitter text-pulse-twitter shadow-glow-cyan',
      dotColor: 'bg-pulse-twitter',
      account: accounts?.twitter,
    },
    {
      key: 'facebook_page',
      name: 'FB Page',
      icon: Facebook,
      activeColor: 'bg-pulse-facebook/20 border-pulse-facebook text-pulse-facebook',
      dotColor: 'bg-pulse-facebook',
      account: accounts?.facebook_page,
    },
    {
      key: 'facebook_profile',
      name: 'FB Profile',
      icon: Facebook,
      activeColor: 'bg-blue-600/20 border-blue-500 text-blue-400',
      dotColor: 'bg-blue-500',
      account: accounts?.facebook_profile,
    },
    {
      key: 'bluesky',
      name: 'Bluesky',
      icon: Send,
      activeColor: 'bg-pulse-bluesky/20 border-pulse-bluesky text-pulse-bluesky',
      dotColor: 'bg-pulse-bluesky',
      account: accounts?.bluesky,
    },
    {
      key: 'webhook',
      name: 'Webhook',
      icon: Webhook,
      activeColor: 'bg-pulse-purple/20 border-pulse-purple text-purple-400',
      dotColor: 'bg-purple-400',
      account: accounts?.webhook,
    },
  ];

  const allSelected = platforms.every(p => selectedTargets.includes(p.key));

  const handleToggleAll = () => {
    if (allSelected) {
      platforms.forEach(p => {
        if (selectedTargets.includes(p.key)) onToggleTarget(p.key);
      });
    } else {
      platforms.forEach(p => {
        if (!selectedTargets.includes(p.key)) onToggleTarget(p.key);
      });
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-gray-400 font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pulse-red animate-pulse" />
          <span>Publish Destinations</span>
        </span>
        <button
          onClick={handleToggleAll}
          className="text-pulse-cyan hover:underline text-[11px] font-semibold"
        >
          {allSelected ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {platforms.map(p => {
          const isSelected = selectedTargets.includes(p.key);
          const Icon = p.icon;

          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onToggleTarget(p.key)}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all duration-200 ${
                isSelected
                  ? `${p.activeColor} ring-1 ring-white/10`
                  : 'bg-deck-card/70 border-deck-border text-gray-400 hover:text-gray-200 hover:bg-deck-hover'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/10' : 'bg-black/40'}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="truncate">{p.name}</span>
              </div>
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                isSelected ? 'bg-white text-black border-transparent' : 'border-gray-600'
              }`}>
                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
