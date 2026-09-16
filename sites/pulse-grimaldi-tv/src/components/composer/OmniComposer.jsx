import React, { useState, useEffect } from 'react';
import { PlatformSelector } from './PlatformSelector';
import { CharCounter } from './CharCounter';
import { MediaUploader } from './MediaUploader';
import { HashtagPresets } from './HashtagPresets';
import { PostPreviewModal } from '../preview/PostPreviewModal';
import { useToast } from '../ui/Toast';
import { DispatchManager } from '../../services/dispatchManager';
import { StorageService } from '../../services/storage';
import { generateId } from '../../lib/utils';
import {
  Send,
  Calendar,
  Save,
  Eye,
  Sparkles,
  Clock,
  Loader2,
  Trash2,
  CheckCircle2,
} from 'lucide-react';

export const OmniComposer = ({
  initialDraft = null,
  onPostDispatched,
  onDraftSaved,
  onScheduled,
  accounts,
  isColumnMode = false,
}) => {
  const { addToast } = useToast();

  const [content, setContent] = useState('');
  const [mediaUrls, setMediaUrls] = useState([]);
  const [selectedTargets, setSelectedTargets] = useState(['twitter', 'facebook_page', 'bluesky']);
  const [isDispatching, setIsDispatching] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduledDateTime, setScheduledDateTime] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');

  // Load draft if passed
  useEffect(() => {
    if (initialDraft) {
      setContent(initialDraft.content || '');
      setMediaUrls(initialDraft.media || []);
      if (initialDraft.targets && initialDraft.targets.length > 0) {
        setSelectedTargets(initialDraft.targets);
      }
      setDraftTitle(initialDraft.title || '');
    }
  }, [initialDraft]);

  const handleToggleTarget = (platformKey) => {
    setSelectedTargets(prev =>
      prev.includes(platformKey)
        ? prev.filter(k => k !== platformKey)
        : [...prev, platformKey]
    );
  };

  const handleInsertTag = (tag) => {
    setContent(prev => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${tag}` : tag;
    });
  };

  const handleAppendSignature = () => {
    const signature = '\n\n📺 Tune in live: https://grimaldi.tv 🔥🎙️ #GrimaldiTV';
    setContent(prev => `${prev}${signature}`);
  };

  const handleClear = () => {
    if (!content.trim() && mediaUrls.length === 0) return;
    if (window.confirm('Clear current composer content?')) {
      setContent('');
      setMediaUrls([]);
      setDraftTitle('');
      setShowScheduler(false);
    }
  };

  // Immediate Cross-Posting
  const handleDispatch = async () => {
    if (!content.trim()) {
      addToast({
        title: 'Empty Post',
        message: 'Please enter content to publish',
        type: 'warning',
      });
      return;
    }

    if (selectedTargets.length === 0) {
      addToast({
        title: 'No Platforms Selected',
        message: 'Please choose at least one social media destination',
        type: 'warning',
      });
      return;
    }

    setIsDispatching(true);

    try {
      const record = await DispatchManager.dispatchPost({
        content: content,
        media: mediaUrls,
        targets: selectedTargets,
      });

      addToast({
        title: 'Dispatched Successfully! 🚀',
        message: `Published to ${selectedTargets.length} platforms (${selectedTargets.join(', ')})`,
        type: 'success',
      });

      // Clear composer on success
      setContent('');
      setMediaUrls([]);
      setDraftTitle('');
      setShowScheduler(false);

      if (onPostDispatched) {
        onPostDispatched(record);
      }
    } catch (err) {
      addToast({
        title: 'Dispatch Failed',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsDispatching(false);
    }
  };

  // Schedule for later
  const handleSchedulePost = () => {
    if (!content.trim()) {
      addToast({ title: 'Empty Content', message: 'Write a message to schedule', type: 'warning' });
      return;
    }
    if (!scheduledDateTime) {
      addToast({ title: 'Select Date/Time', message: 'Please pick a schedule date & time', type: 'warning' });
      return;
    }

    try {
      const item = DispatchManager.schedulePost({
        content: content,
        media: mediaUrls,
        targets: selectedTargets,
        scheduledFor: new Date(scheduledDateTime).toISOString(),
      });

      addToast({
        title: 'Scheduled Successfully! 📅',
        message: `Post queued for ${new Date(scheduledDateTime).toLocaleString()}`,
        type: 'success',
      });

      setContent('');
      setMediaUrls([]);
      setShowScheduler(false);
      setScheduledDateTime('');

      if (onScheduled) {
        onScheduled(item);
      }
    } catch (err) {
      addToast({ title: 'Scheduling Error', message: err.message, type: 'error' });
    }
  };

  // Save to Drafts / Templates
  const handleSaveDraft = () => {
    if (!content.trim()) {
      addToast({ title: 'Empty Draft', message: 'Write some content before saving draft', type: 'warning' });
      return;
    }

    const title = draftTitle.trim() || content.slice(0, 30) + '...';
    const draft = {
      id: initialDraft?.id || generateId(),
      title: title,
      content: content,
      media: mediaUrls,
      targets: selectedTargets,
      updatedAt: new Date().toISOString(),
      isTemplate: false,
    };

    StorageService.addDraft(draft);

    addToast({
      title: 'Draft Saved 💾',
      message: `"${title}" has been saved to your drafts column`,
      type: 'info',
    });

    if (onDraftSaved) {
      onDraftSaved(draft);
    }
  };

  // Keyboard shortcut: Ctrl + Enter / Cmd + Enter to send
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleDispatch();
    }
  };

  return (
    <div className="flex flex-col h-full bg-deck-column p-4 space-y-4 text-white">
      {/* Platform Targets Selector */}
      <PlatformSelector
        selectedTargets={selectedTargets}
        onToggleTarget={handleToggleTarget}
        accounts={accounts}
      />

      {/* Main Text Area Card */}
      <div className="flex-1 flex flex-col bg-deck-card border border-deck-border rounded-2xl p-3.5 focus-within:border-pulse-cyan/60 focus-within:shadow-glow-cyan/20 transition-all duration-200 min-h-[160px]">
        <textarea
          placeholder="What's happening? Compose your cross-platform post (X, Facebook, Bluesky, Webhooks)..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 w-full bg-transparent resize-none text-sm text-gray-100 placeholder-gray-500 focus:outline-none leading-relaxed deck-scrollbar"
        />

        {/* Char Counter meters at bottom of input */}
        <div className="pt-2 border-t border-deck-border/40 flex items-center justify-between">
          <CharCounter text={content} selectedTargets={selectedTargets} />
          {content.trim() && (
            <button
              onClick={handleClear}
              className="text-gray-500 hover:text-pulse-red text-[11px] flex items-center gap-1 transition-colors"
              title="Clear composer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Media Uploader */}
      <MediaUploader mediaUrls={mediaUrls} onChangeMedia={setMediaUrls} />

      {/* Hashtag & Signature Presets */}
      <HashtagPresets
        onInsertTag={handleInsertTag}
        onAppendSignature={handleAppendSignature}
      />

      {/* Post Scheduler Drawer */}
      {showScheduler && (
        <div className="p-3 bg-deck-card border border-pulse-gold/30 rounded-xl space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-pulse-gold" />
              <span>Set Schedule Date & Time</span>
            </span>
            <button
              type="button"
              onClick={() => setShowScheduler(false)}
              className="text-gray-400 hover:text-white text-[11px]"
            >
              Cancel
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={scheduledDateTime}
              onChange={(e) => setScheduledDateTime(e.target.value)}
              className="flex-1 bg-black/60 border border-deck-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-pulse-gold"
            />
            <button
              type="button"
              onClick={handleSchedulePost}
              className="px-4 py-1.5 bg-pulse-gold hover:bg-amber-400 text-black font-bold text-xs rounded-lg transition-colors"
            >
              Queue
            </button>
          </div>
        </div>
      )}

      {/* Action Footer Buttons */}
      <div className="pt-2 border-t border-deck-border flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {/* Live Preview Button */}
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-colors"
            title="Preview how it renders on X, FB, and Bluesky"
          >
            <Eye className="w-3.5 h-3.5 text-pulse-cyan" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          {/* Schedule Button */}
          <button
            type="button"
            onClick={() => setShowScheduler(!showScheduler)}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-semibold transition-colors ${
              showScheduler
                ? 'bg-pulse-gold/20 border-pulse-gold text-amber-300'
                : 'bg-deck-card hover:bg-deck-hover border-deck-border text-gray-300 hover:text-white'
            }`}
            title="Schedule post for later"
          >
            <Calendar className="w-3.5 h-3.5 text-pulse-gold" />
            <span className="hidden sm:inline">Schedule</span>
          </button>

          {/* Save Draft Button */}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5 px-3 py-2 bg-deck-card hover:bg-deck-hover border border-deck-border rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-colors"
            title="Save as draft or template"
          >
            <Save className="w-3.5 h-3.5 text-pulse-purple" />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>

        {/* Primary Dispatch Button */}
        <button
          type="button"
          onClick={handleDispatch}
          disabled={isDispatching || !content.trim() || selectedTargets.length === 0}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-pulse-red to-pink-600 hover:from-red-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-glow-red transition-all duration-200 active:scale-95"
        >
          {isDispatching ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Broadcasting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Post to {selectedTargets.length} Platforms</span>
            </>
          )}
        </button>
      </div>

      {/* Live Preview Modal */}
      <PostPreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        content={content}
        media={mediaUrls}
        targets={selectedTargets}
        accounts={accounts}
        onDispatchNow={handleDispatch}
      />
    </div>
  );
};
