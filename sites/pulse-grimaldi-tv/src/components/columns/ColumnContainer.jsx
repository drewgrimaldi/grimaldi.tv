import React, { useState } from 'react';
import { X, Search, RefreshCw, MoreVertical, SlidersHorizontal } from 'lucide-react';

export const ColumnContainer = ({
  id,
  title,
  icon: Icon,
  count,
  onClose,
  onRefresh,
  width = 'w-88 sm:w-96',
  children,
  headerAction,
  searchPlaceholder = 'Filter...',
  onSearchChange,
}) => {
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (onSearchChange) onSearchChange(term);
  };

  return (
    <div
      className={`flex-shrink-0 ${width} h-[calc(100vh-64px)] flex flex-col bg-deck-column border-r border-deck-border shadow-deck-column transition-all`}
    >
      {/* Column Header Bar */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-deck-header/90 border-b border-deck-border backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className="p-1.5 rounded-lg bg-white/5 text-gray-200 border border-white/5">
              <Icon className="w-4 h-4 text-pulse-cyan" />
            </div>
          )}
          <h3 className="font-bold text-sm text-gray-100 tracking-wide truncate">{title}</h3>
          {count !== undefined && (
            <span className="px-2 py-0.5 rounded-full bg-deck-card border border-deck-border text-[11px] font-mono font-semibold text-gray-400">
              {count}
            </span>
          )}
        </div>

        {/* Header Action Tools */}
        <div className="flex items-center gap-1">
          {headerAction}

          {onSearchChange && (
            <button
              type="button"
              onClick={() => {
                setShowSearch(!showSearch);
                if (showSearch) {
                  setSearchTerm('');
                  onSearchChange('');
                }
              }}
              className={`p-1.5 rounded-lg transition-colors ${
                showSearch ? 'bg-pulse-cyan/20 text-pulse-cyan' : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Search Column"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Refresh Column"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-500 hover:text-pulse-red hover:bg-white/10 transition-colors"
              title="Close Column"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Optional Search Filter Input */}
      {showSearch && (
        <div className="p-2.5 bg-deck-card/70 border-b border-deck-border animate-in fade-in">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-8 pr-3 py-1.5 bg-black/50 border border-deck-border rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-cyan"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Column Scrollable Content */}
      <div className="flex-1 overflow-y-auto deck-scrollbar p-3 space-y-3">
        {children}
      </div>
    </div>
  );
};
