import React, { useState } from 'react';
import {
  Activity,
  Plus,
  Settings,
  Columns,
  Radio,
  Calendar,
  Layers,
  Sparkles,
  HelpCircle,
  Twitter,
  Facebook,
  Send,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';

export const Header = ({
  activeView,
  onChangeView,
  onOpenNewPostModal,
  onOpenSettings,
  onOpenGuide,
  accounts,
  onAddColumn,
  availableColumns,
}) => {
  const [showAddColumnMenu, setShowAddColumnMenu] = useState(false);

  return (
    <header className="h-16 bg-deck-header/90 border-b border-deck-border backdrop-blur-xl px-4 flex items-center justify-between z-30 sticky top-0">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pulse-red to-pink-700 flex items-center justify-center shadow-glow-red border border-white/20">
            <Activity className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-extrabold text-base tracking-wider text-white font-['Outfit']">
                PULSE
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-pulse-red/20 text-pulse-red border border-pulse-red/30">
                PRO DECK
              </span>
            </div>
            <div className="text-[11px] text-gray-400 font-medium tracking-tight mt-0.5">
              grimaldi.tv Social Command
            </div>
          </div>
        </div>

        {/* Live Platform Status Badges */}
        <div className="hidden lg:flex items-center gap-2 ml-4 pl-4 border-l border-deck-border">
          {/* X */}
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/40 border border-deck-border text-[11px] text-gray-300"
            title="X (Twitter) Connection Status"
          >
            <Twitter className="w-3 h-3 text-pulse-twitter" />
            <span className="font-mono text-[10px]">@GrimaldiTV</span>
            <span className="w-1.5 h-1.5 rounded-full bg-pulse-emerald animate-pulse" />
          </div>

          {/* FB Page */}
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/40 border border-deck-border text-[11px] text-gray-300"
            title="Facebook Page Connection Status"
          >
            <Facebook className="w-3 h-3 text-pulse-facebook" />
            <span className="font-mono text-[10px]">FB Page</span>
            <span className="w-1.5 h-1.5 rounded-full bg-pulse-emerald animate-pulse" />
          </div>

          {/* Bluesky */}
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/40 border border-deck-border text-[11px] text-gray-300"
            title="Bluesky Connection Status"
          >
            <Send className="w-3 h-3 text-pulse-bluesky" />
            <span className="font-mono text-[10px]">Bluesky</span>
            <span className="w-1.5 h-1.5 rounded-full bg-pulse-emerald animate-pulse" />
          </div>
        </div>
      </div>

      {/* View Switcher & Action Tools */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* View Switcher Tabs */}
        <div className="hidden md:flex items-center p-1 bg-black/50 rounded-xl border border-deck-border text-xs">
          <button
            type="button"
            onClick={() => onChangeView('deck')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeView === 'deck'
                ? 'bg-deck-card text-white border border-deck-border shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Columns className="w-3.5 h-3.5 text-pulse-cyan" />
            <span>Deck Mode</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('stream')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
              activeView === 'stream'
                ? 'bg-deck-card text-white border border-deck-border shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-pulse-emerald" />
            <span>Stream View</span>
          </button>
        </div>

        {/* Add Column Dropdown (In Deck View) */}
        {activeView === 'deck' && availableColumns && availableColumns.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAddColumnMenu(!showAddColumnMenu)}
              className="flex items-center gap-1.5 px-3 py-2 bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-colors"
            >
              <Columns className="w-3.5 h-3.5 text-pulse-cyan" />
              <span className="hidden sm:inline">+ Add Column</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {showAddColumnMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-deck-column border border-deck-border rounded-xl shadow-2xl p-1.5 z-40 animate-in fade-in zoom-in-95">
                <div className="text-[10px] font-bold text-gray-400 px-2 py-1 uppercase tracking-wider">
                  Available Columns
                </div>
                {availableColumns.map(col => (
                  <button
                    key={col.type}
                    type="button"
                    onClick={() => {
                      onAddColumn(col.type);
                      setShowAddColumnMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-gray-200 hover:text-white hover:bg-white/10 rounded-lg text-left transition-colors"
                  >
                    <span>{col.title}</span>
                    <Plus className="w-3.5 h-3.5 text-pulse-cyan" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* API Guide Button */}
        <button
          type="button"
          onClick={onOpenGuide}
          className="flex items-center gap-1.5 px-3 py-2 bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl text-xs font-semibold text-pulse-gold hover:text-amber-300 transition-colors"
          title="Free Developer Setup Guide"
        >
          <HelpCircle className="w-3.5 h-3.5 text-pulse-gold" />
          <span className="hidden sm:inline">Free Setup</span>
        </button>

        {/* Settings Button */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl text-gray-300 hover:text-white transition-colors"
          title="Settings & Accounts"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* New Post / Broadcast Button */}
        <button
          type="button"
          onClick={onOpenNewPostModal}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pulse-red to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold text-xs rounded-xl shadow-glow-red transition-all duration-200 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Post</span>
        </button>
      </div>
    </header>
  );
};
