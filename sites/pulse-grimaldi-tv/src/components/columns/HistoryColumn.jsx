import React, { useState } from 'react';
import { ColumnContainer } from './ColumnContainer';
import {
  History,
  Twitter,
  Facebook,
  Send,
  ExternalLink,
  Copy,
  Repeat2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { StorageService } from '../../services/storage';
import { useToast } from '../ui/Toast';

export const HistoryColumn = ({ history, onUpdateHistory, onRepost, onClose }) => {
  const { addToast } = useToast();
  const [filterText, setFilterText] = useState('');

  const filteredItems = (history || []).filter(item =>
    item.content.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleDelete = (id) => {
    const updated = StorageService.deleteHistoryItem(id);
    onUpdateHistory(updated);
    addToast({ title: 'Log Removed', message: 'Item deleted from history', type: 'info' });
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    addToast({ title: 'Copied!', message: 'Post content copied to clipboard', type: 'success' });
  };

  const renderPlatformResult = (targetKey, result) => {
    const isSuccess = result?.status === 'success';
    const isError = result?.status === 'error';

    let Icon = Twitter;
    let label = 'X';
    let brandColor = 'text-pulse-twitter border-pulse-twitter/40 bg-pulse-twitter/10';

    if (targetKey === 'facebook_page') {
      Icon = Facebook;
      label = 'FB Page';
      brandColor = 'text-pulse-facebook border-pulse-facebook/40 bg-pulse-facebook/10';
    } else if (targetKey === 'facebook_profile') {
      Icon = Facebook;
      label = 'FB Profile';
      brandColor = 'text-blue-400 border-blue-400/40 bg-blue-400/10';
    } else if (targetKey === 'bluesky') {
      Icon = Send;
      label = 'Bluesky';
      brandColor = 'text-pulse-bluesky border-pulse-bluesky/40 bg-pulse-bluesky/10';
    }

    return (
      <div key={targetKey} className="flex items-center gap-1.5">
        {result?.url && result.url !== '#' ? (
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold hover:opacity-80 transition-opacity ${brandColor}`}
            title={`View on ${label}`}
          >
            <Icon className="w-2.5 h-2.5" />
            <span>{label}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-70" />
          </a>
        ) : (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold ${
              isSuccess ? brandColor : 'text-red-400 border-red-500/40 bg-red-950/30'
            }`}
          >
            <Icon className="w-2.5 h-2.5" />
            <span>{label}</span>
            {isSuccess ? (
              <CheckCircle2 className="w-2.5 h-2.5 text-pulse-emerald" />
            ) : (
              <XCircle className="w-2.5 h-2.5 text-pulse-red" />
            )}
          </span>
        )}
      </div>
    );
  };

  return (
    <ColumnContainer
      id="history"
      title="Published History"
      icon={History}
      count={filteredItems.length}
      onClose={onClose}
      onSearchChange={setFilterText}
      searchPlaceholder="Search history..."
    >
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-8 text-gray-500 space-y-2">
          <History className="w-10 h-10 stroke-1 text-gray-600" />
          <p className="text-xs">No published posts yet</p>
          <span className="text-[11px] text-gray-600">Dispatched posts will appear here.</span>
        </div>
      ) : (
        filteredItems.map(item => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-deck-card border border-deck-border hover:border-deck-active transition-all space-y-2.5 shadow-md"
          >
            {/* Header: Timestamp and status badge */}
            <div className="flex items-center justify-between text-xs pb-2 border-b border-deck-border/40">
              <span className="text-[11px] text-gray-400 font-mono">
                {formatDate(item.timestamp)}
              </span>
              <div className="flex items-center gap-1">
                {item.status === 'published' && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-pulse-emerald/30">
                    <CheckCircle2 className="w-3 h-3 text-pulse-emerald" />
                    <span>Dispatched</span>
                  </span>
                )}
                {item.status === 'partial' && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-500/30">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Partial</span>
                  </span>
                )}
                {item.status === 'failed' && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-red-400 bg-red-950/40 px-2 py-0.5 rounded-full border border-red-500/30">
                    <XCircle className="w-3 h-3" />
                    <span>Failed</span>
                  </span>
                )}
              </div>
            </div>

            {/* Post Content */}
            <p className="text-xs text-gray-200 leading-relaxed whitespace-pre-wrap">
              {item.content}
            </p>

            {/* Attached media */}
            {item.media && item.media.length > 0 && (
              <div className="rounded-lg overflow-hidden border border-deck-border max-h-28 bg-black">
                <img
                  src={item.media[0]}
                  alt="Post Attachment"
                  className="w-full h-28 object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            {/* Platforms Dispatch Results */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {item.targets && item.targets.map(targetKey =>
                renderPlatformResult(targetKey, item.results?.[targetKey])
              )}
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-2 border-t border-deck-border/40 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyText(item.content)}
                  className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-white transition-colors"
                  title="Copy text"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
                {onRepost && (
                  <button
                    type="button"
                    onClick={() => onRepost(item)}
                    className="flex items-center gap-1 text-[11px] text-pulse-cyan hover:underline transition-colors font-semibold"
                    title="Load back into Omni-Composer"
                  >
                    <Repeat2 className="w-3 h-3" />
                    <span>Repost</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-1 text-gray-500 hover:text-pulse-red rounded transition-colors"
                title="Delete from log"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))
      )}
    </ColumnContainer>
  );
};
