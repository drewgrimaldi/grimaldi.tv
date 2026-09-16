import React from 'react';
import { ColumnContainer } from './ColumnContainer';
import { OmniComposer } from '../composer/OmniComposer';
import { PenSquare } from 'lucide-react';

export const ComposerColumn = ({
  initialDraft,
  onPostDispatched,
  onDraftSaved,
  onScheduled,
  accounts,
  onClose,
}) => {
  return (
    <ColumnContainer
      id="composer"
      title="Omni-Composer"
      icon={PenSquare}
      onClose={onClose}
      width="w-96 sm:w-[420px]"
    >
      <div className="-m-3 h-full">
        <OmniComposer
          initialDraft={initialDraft}
          onPostDispatched={onPostDispatched}
          onDraftSaved={onDraftSaved}
          onScheduled={onScheduled}
          accounts={accounts}
          isColumnMode={true}
        />
      </div>
    </ColumnContainer>
  );
};
