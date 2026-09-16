import React from 'react';
import {
  Columns,
  PenSquare,
  Calendar,
  History,
  FileText,
  BarChart3,
  Radio,
  Settings,
  HelpCircle,
  Tv,
  ExternalLink,
} from 'lucide-react';

export const Sidebar = ({
  activeView,
  onChangeView,
  onOpenNewPostModal,
  onOpenSettings,
  onOpenGuide,
  activeColumns = [],
  onScrollToColumn,
}) => {
  const navItems = [
    { id: 'deck', name: 'Deck View', icon: Columns, color: 'text-pulse-cyan' },
    { id: 'stream', name: 'Multi-Feed Stream', icon: Radio, color: 'text-pulse-emerald' },
  ];

  return (
    <aside className="w-16 bg-deck-header/80 border-r border-deck-border flex flex-col items-center justify-between py-4 z-20">
      {/* Top Main Nav Icons */}
      <div className="flex flex-col items-center gap-3 w-full px-2">
        {/* Quick Compose Floating Button */}
        <button
          type="button"
          onClick={onOpenNewPostModal}
          className="w-11 h-11 rounded-2xl bg-pulse-red hover:bg-red-600 flex items-center justify-center text-white shadow-glow-red transition-all duration-200 hover:scale-105 active:scale-95 group relative"
          title="Compose New Cross-Post"
        >
          <PenSquare className="w-5 h-5" />
          <span className="absolute left-14 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-deck-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Quick Compose
          </span>
        </button>

        <div className="w-8 h-[1px] bg-deck-border my-1" />

        {/* View Switchers */}
        {navItems.map(item => {
          const isSelected = activeView === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all group relative ${
                isSelected
                  ? 'bg-deck-card text-white border border-deck-border shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              title={item.name}
            >
              <Icon className={`w-5 h-5 ${isSelected ? item.color : ''}`} />
              <span className="absolute left-14 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-deck-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Utility Icons */}
      <div className="flex flex-col items-center gap-3 w-full px-2">
        {/* Free Developer Setup Guide */}
        <button
          type="button"
          onClick={onOpenGuide}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-pulse-gold hover:text-amber-300 hover:bg-pulse-gold/10 transition-colors group relative"
          title="Free Developer API Guide"
        >
          <HelpCircle className="w-5 h-5" />
          <span className="absolute left-14 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-deck-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Developer Setup Guide
          </span>
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors group relative"
          title="Settings & Accounts"
        >
          <Settings className="w-5 h-5" />
          <span className="absolute left-14 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-deck-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Deck Settings
          </span>
        </button>

        {/* Grimaldi TV Live Hub Link */}
        <a
          href="https://grimaldi.tv"
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-pulse-red hover:bg-pulse-red/10 transition-colors group relative"
          title="Open Grimaldi.tv"
        >
          <Tv className="w-5 h-5" />
          <span className="absolute left-14 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-deck-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Grimaldi.tv Live
          </span>
        </a>
      </div>
    </aside>
  );
};
