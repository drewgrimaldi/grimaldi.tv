import React, { useState } from 'react';
import { ColumnContainer } from './ColumnContainer';
import { FileText, Bookmark, Edit, Trash2, Sparkles, Plus } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { useToast } from '../ui/Toast';

export const DraftsColumn = ({ drafts, onUpdateDrafts, onLoadDraft, onClose, onNewDraft }) => {
  const { addToast } = useToast();
  const [filterText, setFilterText] = useState('');

  const filteredDrafts = (drafts || []).filter(d =>
    (d.title || '').toLowerCase().includes(filterText.toLowerCase()) ||
    (d.content || '').toLowerCase().includes(filterText.toLowerCase())
  );

  const handleDelete = (id) => {
    if (window.confirm('Delete this draft?')) {
      const updated = StorageService.deleteDraft(id);
      onUpdateDrafts(updated);
      addToast({ title: 'Draft Deleted', message: 'Removed from drafts', type: 'info' });
    }
  };

  return (
    <ColumnContainer
      id="drafts"
      title="Drafts & Templates"
      icon={FileText}
      count={filteredDrafts.length}
      onClose={onClose}
      onSearchChange={setFilterText}
      searchPlaceholder="Filter drafts & templates..."
      headerAction={
        onNewDraft && (
          <button
            type="button"
            onClick={onNewDraft}
            className="p-1.5 rounded-lg text-pulse-cyan hover:bg-pulse-cyan/10 transition-colors"
            title="New Draft"
          >
            <Plus className="w-4 h-4" />
          </button>
        )
      }
    >
      {filteredDrafts.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-8 text-gray-500 space-y-2">
          <FileText className="w-10 h-10 stroke-1 text-gray-600" />
          <p className="text-xs">No saved drafts</p>
          <span className="text-[11px] text-gray-600">
            Save drafts or templates from the Omni-Composer.
          </span>
        </div>
      ) : (
        filteredDrafts.map(draft => (
          <div
            key={draft.id}
            className="p-3.5 rounded-xl bg-deck-card border border-deck-border hover:border-deck-active transition-all space-y-2 shadow-md"
          >
            {/* Header: Title and Template badge */}
            <div className="flex items-center justify-between pb-1.5 border-b border-deck-border/40">
              <span className="font-bold text-xs text-gray-100 truncate pr-2">
                {draft.title || 'Untitled Draft'}
              </span>
              {draft.isTemplate ? (
                <span className="flex items-center gap-1 text-[10px] font-bold text-pulse-gold bg-amber-950/40 px-2 py-0.5 rounded-md border border-pulse-gold/30">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>TEMPLATE</span>
                </span>
              ) : (
                <span className="text-[10px] text-gray-500 font-mono">Draft</span>
              )}
            </div>

            {/* Content Preview */}
            <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed whitespace-pre-wrap">
              {draft.content}
            </p>

            {/* Attached Media indicator */}
            {draft.media && draft.media.length > 0 && (
              <div className="text-[11px] text-gray-400 font-mono">
                📸 {draft.media.length} media attached
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-deck-border/40">
              <button
                type="button"
                onClick={() => onLoadDraft(draft)}
                className="flex items-center gap-1.5 px-3 py-1 bg-deck-header hover:bg-deck-hover border border-deck-border rounded-lg text-xs font-semibold text-pulse-cyan hover:underline transition-all"
              >
                <Edit className="w-3 h-3" />
                <span>Load in Composer</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(draft.id)}
                className="p-1 text-gray-500 hover:text-pulse-red rounded transition-colors"
                title="Delete Draft"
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
