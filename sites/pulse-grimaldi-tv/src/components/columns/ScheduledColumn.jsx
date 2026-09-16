import React, { useState } from 'react';
import { ColumnContainer } from './ColumnContainer';
import { Calendar, Clock, Twitter, Facebook, Send, Trash2, Zap, AlertCircle } from 'lucide-react';
import { formatScheduledDate } from '../../lib/utils';
import { StorageService } from '../../services/storage';
import { DispatchManager } from '../../services/dispatchManager';
import { useToast } from '../ui/Toast';

export const ScheduledColumn = ({ scheduled, onUpdateScheduled, onPostDispatched, onClose, onEditPost }) => {
  const { addToast } = useToast();
  const [filterText, setFilterText] = useState('');

  const filteredItems = (scheduled || []).filter(item =>
    item.content.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleDelete = (id) => {
    if (window.confirm('Cancel this scheduled post?')) {
      const updated = StorageService.removeScheduledItem(id);
      onUpdateScheduled(updated);
      addToast({ title: 'Post Removed', message: 'Cancelled scheduled post', type: 'info' });
    }
  };

  const handlePostNow = async (item) => {
    try {
      const record = await DispatchManager.dispatchPost({
        content: item.content,
        media: item.media,
        targets: item.targets,
      });

      // Remove from scheduled queue
      const updated = StorageService.removeScheduledItem(item.id);
      onUpdateScheduled(updated);

      addToast({
        title: 'Dispatched Immediately! ⚡',
        message: 'Published scheduled post to all targets',
        type: 'success',
      });

      if (onPostDispatched) onPostDispatched(record);
    } catch (e) {
      addToast({ title: 'Dispatch Error', message: e.message, type: 'error' });
    }
  };

  const renderPlatformIcon = (target) => {
    switch (target) {
      case 'twitter':
        return <Twitter key={target} className="w-3 h-3 text-pulse-twitter" title="X" />;
      case 'facebook_page':
      case 'facebook_profile':
        return <Facebook key={target} className="w-3 h-3 text-pulse-facebook" title="Facebook" />;
      case 'bluesky':
        return <Send key={target} className="w-3 h-3 text-pulse-bluesky" title="Bluesky" />;
      default:
        return <span key={target} className="text-[10px] text-gray-400 font-mono">WH</span>;
    }
  };

  return (
    <ColumnContainer
      id="scheduled"
      title="Scheduled Queue"
      icon={Calendar}
      count={filteredItems.length}
      onClose={onClose}
      onSearchChange={setFilterText}
      searchPlaceholder="Filter scheduled posts..."
    >
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-8 text-gray-500 space-y-2">
          <Calendar className="w-10 h-10 stroke-1 text-gray-600" />
          <p className="text-xs">No upcoming scheduled posts</p>
          <span className="text-[11px] text-gray-600">
            Use the composer to queue posts for specific times.
          </span>
        </div>
      ) : (
        filteredItems.map(item => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-deck-card border border-deck-border hover:border-deck-active transition-all space-y-2.5 shadow-md"
          >
            {/* Header: Scheduled time & targets */}
            <div className="flex items-center justify-between text-xs pb-2 border-b border-deck-border/40">
              <div className="flex items-center gap-1.5 text-pulse-gold font-semibold">
                <Clock className="w-3.5 h-3.5 text-pulse-gold animate-pulse" />
                <span className="font-mono text-[11px]">{formatScheduledDate(item.scheduledFor)}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-full border border-deck-border">
                {(item.targets || []).map(renderPlatformIcon)}
              </div>
            </div>

            {/* Content Preview */}
            <p className="text-xs text-gray-200 line-clamp-3 leading-relaxed whitespace-pre-wrap">
              {item.content}
            </p>

            {/* Media thumbnail if exists */}
            {item.media && item.media.length > 0 && (
              <div className="rounded-lg overflow-hidden border border-deck-border max-h-24 bg-black">
                <img
                  src={item.media[0]}
                  alt="Attachment"
                  className="w-full h-24 object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            {/* Footer Action Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-deck-border/40">
              <button
                type="button"
                onClick={() => handlePostNow(item)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pulse-emerald/10 hover:bg-pulse-emerald/20 border border-pulse-emerald/30 text-emerald-400 text-[11px] font-semibold transition-colors"
                title="Post now without waiting"
              >
                <Zap className="w-3 h-3" />
                <span>Post Now</span>
              </button>

              <div className="flex items-center gap-1">
                {onEditPost && (
                  <button
                    type="button"
                    onClick={() => onEditPost(item)}
                    className="px-2.5 py-1 text-[11px] text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1 text-gray-500 hover:text-pulse-red rounded-lg hover:bg-white/10 transition-colors"
                  title="Cancel post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </ColumnContainer>
  );
};
