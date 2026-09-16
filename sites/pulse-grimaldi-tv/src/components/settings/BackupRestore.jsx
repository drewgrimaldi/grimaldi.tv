import React, { useState } from 'react';
import { Download, Upload, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { useToast } from '../ui/Toast';

export const BackupRestore = ({ onDataReloaded }) => {
  const { addToast } = useToast();
  const [importJson, setImportJson] = useState('');

  const handleExport = () => {
    const jsonString = StorageService.exportAllData();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulse_grimaldi_tv_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    addToast({
      title: 'Backup Downloaded 📦',
      message: 'All your accounts, drafts, and logs have been exported.',
      type: 'success',
    });
  };

  const handleImport = (e) => {
    e.preventDefault();
    if (!importJson.trim()) return;

    const res = StorageService.importAllData(importJson);
    if (res.success) {
      addToast({
        title: 'Restore Completed 🎉',
        message: 'Your backup has been loaded into Pulse.',
        type: 'success',
      });
      setImportJson('');
      if (onDataReloaded) onDataReloaded();
    } else {
      addToast({
        title: 'Import Failed',
        message: res.error || 'Invalid backup JSON file',
        type: 'error',
      });
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all Pulse data to factory defaults? This will clear customized history and credentials.')) {
      StorageService.resetToDefaults();
      addToast({ title: 'Reset Completed', message: 'Pulse reset to initial state.', type: 'info' });
      if (onDataReloaded) onDataReloaded();
    }
  };

  return (
    <div className="space-y-6 text-xs text-gray-300">
      {/* Export Card */}
      <div className="p-4 bg-deck-card border border-deck-border rounded-xl flex items-center justify-between">
        <div>
          <h4 className="font-bold text-white text-sm">Export Data Vault</h4>
          <p className="text-gray-400 mt-0.5">
            Download a single JSON file containing all your drafts, templates, scheduled posts, and account configurations.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-deck-header hover:bg-deck-hover border border-deck-border rounded-xl text-white font-semibold transition-colors"
        >
          <Download className="w-4 h-4 text-pulse-cyan" />
          <span>Export JSON</span>
        </button>
      </div>

      {/* Import Card */}
      <div className="p-4 bg-deck-card border border-deck-border rounded-xl space-y-3">
        <h4 className="font-bold text-white text-sm">Restore from JSON Backup</h4>
        <textarea
          rows={4}
          placeholder="Paste backup JSON data here..."
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          className="w-full bg-black/50 border border-deck-border rounded-xl p-3 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-cyan resize-none"
        />
        <button
          type="button"
          onClick={handleImport}
          disabled={!importJson.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-pulse-cyan hover:bg-cyan-400 disabled:opacity-40 text-black font-bold rounded-xl transition-all"
        >
          <Upload className="w-4 h-4" />
          <span>Restore Backup</span>
        </button>
      </div>

      {/* Factory Reset */}
      <div className="p-4 bg-red-950/20 border border-pulse-red/30 rounded-xl flex items-center justify-between">
        <div>
          <h4 className="font-bold text-red-300 text-sm">Factory Reset</h4>
          <p className="text-gray-400 mt-0.5">
            Clear all local storage and reload original demo state.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 px-4 py-2 bg-pulse-red hover:bg-red-600 text-white font-bold rounded-xl shadow-glow-red transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset All</span>
        </button>
      </div>
    </div>
  );
};
