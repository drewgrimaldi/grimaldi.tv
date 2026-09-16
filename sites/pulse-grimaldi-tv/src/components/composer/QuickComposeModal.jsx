import React from 'react';
import { Modal } from '../ui/Modal';
import { OmniComposer } from './OmniComposer';
import { PenSquare } from 'lucide-react';

export const QuickComposeModal = ({
  isOpen,
  onClose,
  initialDraft,
  onPostDispatched,
  onDraftSaved,
  onScheduled,
  accounts,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Multi-Platform Post"
      icon={PenSquare}
      maxWidth="max-w-2xl"
    >
      <div className="-m-6">
        <OmniComposer
          initialDraft={initialDraft}
          onPostDispatched={(res) => {
            onPostDispatched(res);
            onClose();
          }}
          onDraftSaved={(draft) => {
            onDraftSaved(draft);
          }}
          onScheduled={(item) => {
            onScheduled(item);
            onClose();
          }}
          accounts={accounts}
        />
      </div>
    </Modal>
  );
};
