import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Settings, Key, BookOpen, Database, Shield, X } from 'lucide-react';
import { AccountManager } from './AccountManager';
import { APISetupGuide } from './APISetupGuide';
import { BackupRestore } from './BackupRestore';

export const SettingsModal = ({
  isOpen,
  onClose,
  accounts,
  onUpdateAccounts,
  initialTab = 'accounts',
  onDataReloaded,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [guidePlatform, setGuidePlatform] = useState('twitter');

  const handleOpenGuideForPlatform = (platformKey) => {
    setGuidePlatform(platformKey);
    setActiveTab('guide');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pulse Command Deck Settings"
      icon={Settings}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-2 p-1.5 bg-deck-card rounded-xl border border-deck-border">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'accounts'
                ? 'bg-deck-header text-white border border-deck-border shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-pulse-cyan" />
            <span>Social Accounts & API Keys</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'guide'
                ? 'bg-deck-header text-white border border-deck-border shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-pulse-gold" />
            <span>Free Developer API Setup Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'backup'
                ? 'bg-deck-header text-white border border-deck-border shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-pulse-purple" />
            <span>Backup & Storage Vault</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        {activeTab === 'accounts' && (
          <AccountManager
            accounts={accounts}
            onUpdateAccounts={onUpdateAccounts}
            onOpenGuide={handleOpenGuideForPlatform}
          />
        )}

        {activeTab === 'guide' && (
          <APISetupGuide initialPlatform={guidePlatform} />
        )}

        {activeTab === 'backup' && (
          <BackupRestore onDataReloaded={onDataReloaded} />
        )}
      </div>
    </Modal>
  );
};
