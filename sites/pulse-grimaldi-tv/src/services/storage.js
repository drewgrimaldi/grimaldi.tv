import {
  INITIAL_ACCOUNTS,
  INITIAL_POST_HISTORY,
  INITIAL_SCHEDULED_POSTS,
  INITIAL_DRAFTS,
  DEFAULT_COLUMNS,
  HASHTAG_PRESETS,
} from '../lib/mockData';

const KEYS = {
  ACCOUNTS: 'pulse_accounts_v1',
  HISTORY: 'pulse_history_v1',
  SCHEDULED: 'pulse_scheduled_v1',
  DRAFTS: 'pulse_drafts_v1',
  COLUMNS: 'pulse_columns_v1',
  HASHTAGS: 'pulse_hashtags_v1',
  SETTINGS: 'pulse_settings_v1',
};

// Safe localStorage getter
function getStorageItem(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

// Safe localStorage setter
function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
}

export const StorageService = {
  // Accounts
  getAccounts() {
    return getStorageItem(KEYS.ACCOUNTS, INITIAL_ACCOUNTS);
  },
  saveAccounts(accounts) {
    setStorageItem(KEYS.ACCOUNTS, accounts);
  },
  updateAccount(platformKey, data) {
    const accounts = this.getAccounts();
    accounts[platformKey] = { ...accounts[platformKey], ...data };
    this.saveAccounts(accounts);
    return accounts;
  },

  // History
  getHistory() {
    return getStorageItem(KEYS.HISTORY, INITIAL_POST_HISTORY);
  },
  saveHistory(history) {
    setStorageItem(KEYS.HISTORY, history);
  },
  addHistoryItem(item) {
    const history = this.getHistory();
    const updated = [item, ...history];
    this.saveHistory(updated);
    return updated;
  },
  deleteHistoryItem(id) {
    const history = this.getHistory();
    const updated = history.filter(item => item.id !== id);
    this.saveHistory(updated);
    return updated;
  },
  clearHistory() {
    this.saveHistory([]);
    return [];
  },

  // Scheduled Posts
  getScheduled() {
    return getStorageItem(KEYS.SCHEDULED, INITIAL_SCHEDULED_POSTS);
  },
  saveScheduled(scheduled) {
    setStorageItem(KEYS.SCHEDULED, scheduled);
  },
  addScheduledItem(item) {
    const scheduled = this.getScheduled();
    const updated = [...scheduled, item].sort(
      (a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor)
    );
    this.saveScheduled(updated);
    return updated;
  },
  removeScheduledItem(id) {
    const scheduled = this.getScheduled();
    const updated = scheduled.filter(item => item.id !== id);
    this.saveScheduled(updated);
    return updated;
  },

  // Drafts
  getDrafts() {
    return getStorageItem(KEYS.DRAFTS, INITIAL_DRAFTS);
  },
  saveDrafts(drafts) {
    setStorageItem(KEYS.DRAFTS, drafts);
  },
  addDraft(draft) {
    const drafts = this.getDrafts();
    const existingIndex = drafts.findIndex(d => d.id === draft.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...drafts];
      updated[existingIndex] = { ...draft, updatedAt: new Date().toISOString() };
    } else {
      updated = [{ ...draft, updatedAt: new Date().toISOString() }, ...drafts];
    }
    this.saveDrafts(updated);
    return updated;
  },
  deleteDraft(id) {
    const drafts = this.getDrafts();
    const updated = drafts.filter(d => d.id !== id);
    this.saveDrafts(updated);
    return updated;
  },

  // Deck Columns Layout
  getColumns() {
    return getStorageItem(KEYS.COLUMNS, DEFAULT_COLUMNS);
  },
  saveColumns(columns) {
    setStorageItem(KEYS.COLUMNS, columns);
  },

  // Hashtags
  getHashtags() {
    return getStorageItem(KEYS.HASHTAGS, HASHTAG_PRESETS);
  },
  saveHashtags(tags) {
    setStorageItem(KEYS.HASHTAGS, tags);
  },

  // Full Export & Import Backup
  exportAllData() {
    const data = {
      accounts: this.getAccounts(),
      history: this.getHistory(),
      scheduled: this.getScheduled(),
      drafts: this.getDrafts(),
      columns: this.getColumns(),
      hashtags: this.getHashtags(),
      exportedAt: new Date().toISOString(),
      version: 'pulse_1.0',
    };
    return JSON.stringify(data, null, 2);
  },
  importAllData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.accounts) this.saveAccounts(data.accounts);
      if (data.history) this.saveHistory(data.history);
      if (data.scheduled) this.saveScheduled(data.scheduled);
      if (data.drafts) this.saveDrafts(data.drafts);
      if (data.columns) this.saveColumns(data.columns);
      if (data.hashtags) this.saveHashtags(data.hashtags);
      return { success: true };
    } catch (e) {
      console.error('Failed to import backup JSON:', e);
      return { success: false, error: e.message };
    }
  },
  resetToDefaults() {
    localStorage.removeItem(KEYS.ACCOUNTS);
    localStorage.removeItem(KEYS.HISTORY);
    localStorage.removeItem(KEYS.SCHEDULED);
    localStorage.removeItem(KEYS.DRAFTS);
    localStorage.removeItem(KEYS.COLUMNS);
    localStorage.removeItem(KEYS.HASHTAGS);
    localStorage.removeItem(KEYS.SETTINGS);
  }
};
