import React, { useState, useEffect, useCallback } from 'react';
import { ToastProvider, useToast } from './components/ui/Toast';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DeckLayout } from './components/layout/DeckLayout';
import { StreamView } from './components/views/StreamView';
import { QuickComposeModal } from './components/composer/QuickComposeModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { StorageService } from './services/storage';
import { DispatchManager } from './services/dispatchManager';
import { generateId } from './lib/utils';
import EmailGate from './components/EmailGate';

function PulseDashboard() {
  const { addToast } = useToast();

  // Primary State
  const [activeView, setActiveView] = useState('deck'); // 'deck' | 'stream'
  const [accounts, setAccounts] = useState(() => StorageService.getAccounts());
  const [history, setHistory] = useState(() => StorageService.getHistory());
  const [scheduled, setScheduled] = useState(() => StorageService.getScheduled());
  const [drafts, setDrafts] = useState(() => StorageService.getDrafts());
  const [columns, setColumns] = useState(() => StorageService.getColumns());

  // Modals & Composer Draft
  const [isNewPostOpen, setIsNewPostOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState('accounts');
  const [composerDraft, setComposerDraft] = useState(null);

  // Background Auto-Dispatch worker for due scheduled posts
  useEffect(() => {
    const checkScheduled = () => {
      DispatchManager.processDueScheduledPosts((dispatchedRecord) => {
        setHistory(prev => [dispatchedRecord, ...prev]);
        setScheduled(StorageService.getScheduled());
        addToast({
          title: 'Scheduled Broadcast Dispatched! ⏰',
          message: `Post automatically sent to ${dispatchedRecord.targets?.join(', ')}`,
          type: 'success',
        });
      });
    };

    // Run immediately and then every 30 seconds
    checkScheduled();
    const interval = setInterval(checkScheduled, 30000);
    return () => clearInterval(interval);
  }, [addToast]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl + N or Cmd + N -> Open Quick Compose
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setIsNewPostOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Post Dispatched Handler
  const handlePostDispatched = useCallback((record) => {
    setHistory(StorageService.getHistory());
    setScheduled(StorageService.getScheduled());
  }, []);

  // Draft Saved Handler
  const handleDraftSaved = useCallback((draft) => {
    setDrafts(StorageService.getDrafts());
  }, []);

  // Post Scheduled Handler
  const handleScheduled = useCallback((item) => {
    setScheduled(StorageService.getScheduled());
  }, []);

  // Load Draft into Composer
  const handleLoadDraft = (draft) => {
    setComposerDraft(draft);
    setIsNewPostOpen(true);
    addToast({
      title: 'Draft Loaded',
      message: `"${draft.title || 'Draft'}" loaded into Omni-Composer`,
      type: 'info',
    });
  };

  // Repost from History
  const handleRepost = (historyItem) => {
    setComposerDraft({
      id: generateId(),
      content: historyItem.content,
      media: historyItem.media || [],
      targets: historyItem.targets || ['twitter', 'facebook_page', 'bluesky'],
      title: 'Repost from ' + new Date(historyItem.timestamp).toLocaleDateString(),
    });
    setIsNewPostOpen(true);
    addToast({
      title: 'Post Cloned',
      message: 'Loaded into Omni-Composer for quick reposting',
      type: 'info',
    });
  };

  // Edit Scheduled Post
  const handleEditScheduled = (item) => {
    setComposerDraft({
      id: item.id,
      content: item.content,
      media: item.media || [],
      targets: item.targets || ['twitter', 'facebook_page', 'bluesky'],
      title: 'Edit Scheduled Post',
    });
    setIsNewPostOpen(true);
  };

  // Add Column to Deck
  const handleAddColumn = (columnType) => {
    const typeTitles = {
      composer: 'Omni Composer',
      scheduled: 'Scheduled Queue',
      history: 'Published History',
      drafts: 'Drafts & Templates',
      analytics: 'Deck Analytics',
      stream: 'Multi-Feed Stream',
    };

    const newCol = {
      id: `col_${columnType}_${Date.now()}`,
      type: columnType,
      title: typeTitles[columnType] || columnType,
      visible: true,
      width: columnType === 'composer' ? 'w-96 sm:w-[420px]' : 'w-88 sm:w-96',
    };

    const updated = [...columns, newCol];
    setColumns(updated);
    StorageService.saveColumns(updated);
    addToast({
      title: 'Column Added',
      message: `Added ${newCol.title} to your command deck`,
      type: 'info',
    });
  };

  // Close / Remove Column
  const handleCloseColumn = (colId) => {
    const updated = columns.filter(c => c.id !== colId);
    setColumns(updated);
    StorageService.saveColumns(updated);
  };

  // Open Guide in Settings Modal
  const handleOpenGuide = () => {
    setSettingsInitialTab('guide');
    setIsSettingsOpen(true);
  };

  // Reload all storage data
  const handleDataReloaded = () => {
    setAccounts(StorageService.getAccounts());
    setHistory(StorageService.getHistory());
    setScheduled(StorageService.getScheduled());
    setDrafts(StorageService.getDrafts());
    setColumns(StorageService.getColumns());
  };

  // Available Column Types for Add Menu
  const availableColumnTypes = [
    { type: 'composer', title: 'Omni-Composer' },
    { type: 'scheduled', title: 'Scheduled Queue' },
    { type: 'history', title: 'Published History' },
    { type: 'drafts', title: 'Drafts & Templates' },
    { type: 'analytics', title: 'Deck Analytics' },
    { type: 'stream', title: 'Live Multi-Feed' },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-background overflow-hidden select-none font-sans">
      {/* Top Header */}
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenNewPostModal={() => {
          setComposerDraft(null);
          setIsNewPostOpen(true);
        }}
        onOpenSettings={() => {
          setSettingsInitialTab('accounts');
          setIsSettingsOpen(true);
        }}
        onOpenGuide={handleOpenGuide}
        accounts={accounts}
        onAddColumn={handleAddColumn}
        availableColumns={availableColumnTypes}
      />

      {/* Main Workspace (Sidebar + Views) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeView={activeView}
          onChangeView={setActiveView}
          onOpenNewPostModal={() => {
            setComposerDraft(null);
            setIsNewPostOpen(true);
          }}
          onOpenSettings={() => {
            setSettingsInitialTab('accounts');
            setIsSettingsOpen(true);
          }}
          onOpenGuide={handleOpenGuide}
          activeColumns={columns}
        />

        {/* Dynamic Viewport */}
        {activeView === 'deck' ? (
          <DeckLayout
            columns={columns}
            onCloseColumn={handleCloseColumn}
            onUpdateScheduled={setScheduled}
            onUpdateHistory={setHistory}
            onUpdateDrafts={setDrafts}
            onPostDispatched={handlePostDispatched}
            onDraftSaved={handleDraftSaved}
            onScheduled={handleScheduled}
            onLoadDraft={handleLoadDraft}
            onRepost={handleRepost}
            onEditScheduled={handleEditScheduled}
            onNewDraft={() => {
              setComposerDraft(null);
              setIsNewPostOpen(true);
            }}
            accounts={accounts}
            history={history}
            scheduled={scheduled}
            drafts={drafts}
            composerDraft={composerDraft}
          />
        ) : (
          <StreamView
            accounts={accounts}
            history={history}
            scheduled={scheduled}
            drafts={drafts}
            onPostDispatched={handlePostDispatched}
            onDraftSaved={handleDraftSaved}
            onScheduled={handleScheduled}
            onUpdateHistory={setHistory}
            onUpdateScheduled={setScheduled}
            onRepost={handleRepost}
          />
        )}
      </div>

      {/* Quick Compose Modal */}
      <QuickComposeModal
        isOpen={isNewPostOpen}
        onClose={() => {
          setIsNewPostOpen(false);
          setComposerDraft(null);
        }}
        initialDraft={composerDraft}
        onPostDispatched={handlePostDispatched}
        onDraftSaved={handleDraftSaved}
        onScheduled={handleScheduled}
        accounts={accounts}
      />

      {/* Settings & Guide Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        accounts={accounts}
        onUpdateAccounts={setAccounts}
        initialTab={settingsInitialTab}
        onDataReloaded={handleDataReloaded}
      />
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState('checking');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/session', { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setMode(data.ok ? 'builder' : 'gate');
      })
      .catch(() => {
        if (!cancelled) setMode('gate');
      });
    return () => { cancelled = true; };
  }, []);

  if (mode === 'checking') {
    return <div className="min-h-screen w-screen bg-background" />;
  }

  if (mode === 'gate') {
    return <EmailGate onUnlock={() => setMode('builder')} />;
  }

  return (
    <ToastProvider>
      <PulseDashboard />
    </ToastProvider>
  );
}
