import React from 'react';
import { ComposerColumn } from '../columns/ComposerColumn';
import { ScheduledColumn } from '../columns/ScheduledColumn';
import { HistoryColumn } from '../columns/HistoryColumn';
import { DraftsColumn } from '../columns/DraftsColumn';
import { AnalyticsColumn } from '../columns/AnalyticsColumn';
import { FeedStreamColumn } from '../columns/FeedStreamColumn';

export const DeckLayout = ({
  columns,
  onCloseColumn,
  onUpdateScheduled,
  onUpdateHistory,
  onUpdateDrafts,
  onPostDispatched,
  onDraftSaved,
  onScheduled,
  onLoadDraft,
  onRepost,
  onEditScheduled,
  onNewDraft,
  accounts,
  history,
  scheduled,
  drafts,
  composerDraft,
}) => {
  return (
    <div className="flex-1 flex overflow-x-auto deck-scrollbar bg-deck-bg select-text">
      {columns.map(column => {
        if (!column.visible) return null;

        switch (column.type) {
          case 'composer':
            return (
              <ComposerColumn
                key={column.id}
                initialDraft={composerDraft}
                onPostDispatched={onPostDispatched}
                onDraftSaved={onDraftSaved}
                onScheduled={onScheduled}
                accounts={accounts}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          case 'scheduled':
            return (
              <ScheduledColumn
                key={column.id}
                scheduled={scheduled}
                onUpdateScheduled={onUpdateScheduled}
                onPostDispatched={onPostDispatched}
                onEditPost={onEditScheduled}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          case 'history':
            return (
              <HistoryColumn
                key={column.id}
                history={history}
                onUpdateHistory={onUpdateHistory}
                onRepost={onRepost}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          case 'drafts':
            return (
              <DraftsColumn
                key={column.id}
                drafts={drafts}
                onUpdateDrafts={onUpdateDrafts}
                onLoadDraft={onLoadDraft}
                onNewDraft={onNewDraft}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          case 'analytics':
            return (
              <AnalyticsColumn
                key={column.id}
                history={history}
                scheduled={scheduled}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          case 'stream':
            return (
              <FeedStreamColumn
                key={column.id}
                history={history}
                onClose={() => onCloseColumn(column.id)}
              />
            );

          default:
            return null;
        }
      })}
    </div>
  );
};
