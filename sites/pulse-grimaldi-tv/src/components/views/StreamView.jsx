import React from 'react';
import { OmniComposer } from '../composer/OmniComposer';
import { FeedStreamColumn } from '../columns/FeedStreamColumn';
import { HistoryColumn } from '../columns/HistoryColumn';
import { ScheduledColumn } from '../columns/ScheduledColumn';

export const StreamView = ({
  accounts,
  history,
  scheduled,
  drafts,
  onPostDispatched,
  onDraftSaved,
  onScheduled,
  onUpdateHistory,
  onUpdateScheduled,
  onRepost,
}) => {
  return (
    <div className="flex-1 overflow-y-auto deck-scrollbar p-4 md:p-6 bg-deck-bg">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Omni-Composer & Scheduled */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-deck-column border border-deck-border rounded-2xl p-4 shadow-xl">
            <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pulse-red animate-pulse" />
              <span>Omni-Composer</span>
            </h3>
            <div className="-m-4 pt-2">
              <OmniComposer
                accounts={accounts}
                onPostDispatched={onPostDispatched}
                onDraftSaved={onDraftSaved}
                onScheduled={onScheduled}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Published History Feed */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-deck-column border border-deck-border rounded-2xl overflow-hidden shadow-xl">
            <HistoryColumn
              history={history}
              onUpdateHistory={onUpdateHistory}
              onRepost={onRepost}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
