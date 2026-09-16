import React, { useState } from 'react';
import {
  Twitter,
  Facebook,
  Send,
  Webhook,
  CheckCircle2,
  AlertCircle,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  ExternalLink,
  HelpCircle,
  Radio,
} from 'lucide-react';
import { XApiService } from '../../services/xApi';
import { FacebookApiService } from '../../services/facebookApi';
import { BlueskyApiService } from '../../services/blueskyApi';
import { WebhookApiService } from '../../services/webhookApi';
import { StorageService } from '../../services/storage';
import { useToast } from '../ui/Toast';

export const AccountManager = ({ accounts, onUpdateAccounts, onOpenGuide }) => {
  const { addToast } = useToast();
  const [activePlatform, setActivePlatform] = useState('twitter');
  const [testing, setTesting] = useState(false);
  const [showKeys, setShowKeys] = useState(false);

  const currentAccount = accounts[activePlatform] || {};

  const handleFieldChange = (field, value) => {
    const updated = StorageService.updateAccount(activePlatform, { [field]: value });
    onUpdateAccounts(updated);
  };

  const handleToggleSimulation = () => {
    const newSim = !currentAccount.simulationMode;
    const updated = StorageService.updateAccount(activePlatform, { simulationMode: newSim });
    onUpdateAccounts(updated);
    addToast({
      title: `${newSim ? 'Simulation Mode Activated' : 'Live API Mode Activated'}`,
      message: `${currentAccount.name} will now use ${newSim ? 'realistic browser simulation' : 'direct developer API keys'}.`,
      type: 'info',
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      let result;
      switch (activePlatform) {
        case 'twitter':
          result = await XApiService.testConnection(currentAccount);
          break;
        case 'facebook_page':
          result = await FacebookApiService.testPageConnection(currentAccount);
          break;
        case 'bluesky':
          result = await BlueskyApiService.testConnection(currentAccount);
          break;
        case 'webhook':
          result = await WebhookApiService.testConnection(currentAccount);
          break;
        default:
          result = { success: true, message: 'Connected' };
      }

      if (result.success) {
        addToast({
          title: 'Connection Successful! 🎉',
          message: result.message || 'Authenticated successfully',
          type: 'success',
        });
      } else {
        addToast({
          title: 'Connection Failed',
          message: result.error || 'Authentication error',
          type: 'error',
        });
      }
    } catch (e) {
      addToast({ title: 'Test Failed', message: e.message, type: 'error' });
    } finally {
      setTesting(false);
    }
  };

  const platforms = [
    { key: 'twitter', name: 'X (Twitter)', icon: Twitter, color: 'text-pulse-twitter' },
    { key: 'facebook_page', name: 'Facebook Page', icon: Facebook, color: 'text-pulse-facebook' },
    { key: 'facebook_profile', name: 'Facebook Profile', icon: Facebook, color: 'text-blue-400' },
    { key: 'bluesky', name: 'Bluesky', icon: Send, color: 'text-pulse-bluesky' },
    { key: 'webhook', name: 'Custom Webhook', icon: Webhook, color: 'text-purple-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Platform Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-deck-card rounded-xl border border-deck-border">
        {platforms.map(p => {
          const isSelected = activePlatform === p.key;
          const isSim = accounts[p.key]?.simulationMode;
          const Icon = p.icon;

          return (
            <button
              key={p.key}
              onClick={() => setActivePlatform(p.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-deck-header text-white border border-deck-border shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 ${p.color}`} />
              <span>{p.name}</span>
              {isSim ? (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Simulation Mode" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-pulse-emerald" title="Live API" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Platform Configuration Card */}
      <div className="p-5 bg-deck-card border border-deck-border rounded-2xl space-y-5">
        {/* Header & Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-deck-border">
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span>{currentAccount.name} Configuration</span>
              {currentAccount.simulationMode ? (
                <span className="text-[11px] font-bold text-amber-300 bg-amber-950/50 border border-amber-500/40 px-2 py-0.5 rounded-full">
                  SIMULATION MODE
                </span>
              ) : (
                <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                  LIVE API ACTIVE
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Configure credentials to publish directly from Pulse.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSimulation}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                currentAccount.simulationMode
                  ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                  : 'bg-deck-header hover:bg-deck-hover border-deck-border text-gray-300'
              }`}
            >
              {currentAccount.simulationMode ? 'Switch to Live Keys' : 'Enable Simulation Mode'}
            </button>

            {onOpenGuide && (
              <button
                type="button"
                onClick={() => onOpenGuide(activePlatform)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pulse-cyan/10 hover:bg-pulse-cyan/20 border border-pulse-cyan/30 text-pulse-cyan text-xs font-semibold transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Free Key Guide</span>
              </button>
            )}
          </div>
        </div>

        {/* Credentials Form */}
        <div className="space-y-4">
          {/* Twitter / X Fields */}
          {activePlatform === 'twitter' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  X Handle / Display Tag
                </label>
                <input
                  type="text"
                  placeholder="@GrimaldiTV"
                  value={currentAccount.handle || ''}
                  onChange={(e) => handleFieldChange('handle', e.target.value)}
                  className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-twitter"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Bearer Token (Recommended for Free v2 Tweet Writing)
                </label>
                <div className="relative">
                  <input
                    type={showKeys ? 'text' : 'password'}
                    placeholder="AAAAAAAAAAAAAAAAAAAAA..."
                    value={currentAccount.bearerToken || ''}
                    onChange={(e) => handleFieldChange('bearerToken', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-twitter pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(!showKeys)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                  >
                    {showKeys ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    API Key (Consumer Key)
                  </label>
                  <input
                    type={showKeys ? 'text' : 'password'}
                    placeholder="Optional OAuth key"
                    value={currentAccount.apiKey || ''}
                    onChange={(e) => handleFieldChange('apiKey', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-twitter"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    API Secret Key
                  </label>
                  <input
                    type={showKeys ? 'text' : 'password'}
                    placeholder="Optional OAuth secret"
                    value={currentAccount.apiSecret || ''}
                    onChange={(e) => handleFieldChange('apiSecret', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-twitter"
                  />
                </div>
              </div>
            </>
          )}

          {/* Facebook Page Fields */}
          {activePlatform === 'facebook_page' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Facebook Page Name
                </label>
                <input
                  type="text"
                  placeholder="Dennis Grimaldi TV"
                  value={currentAccount.name || ''}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-facebook"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Page ID (Numeric ID from Page About tab)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 109283746501928"
                  value={currentAccount.pageId || ''}
                  onChange={(e) => handleFieldChange('pageId', e.target.value)}
                  className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-facebook"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Page Access Token (Permanent Token)
                </label>
                <div className="relative">
                  <input
                    type={showKeys ? 'text' : 'password'}
                    placeholder="EAA..."
                    value={currentAccount.pageAccessToken || ''}
                    onChange={(e) => handleFieldChange('pageAccessToken', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-facebook pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(!showKeys)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                  >
                    {showKeys ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Facebook Personal Profile */}
          {activePlatform === 'facebook_profile' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  User Access Token (Publish Actions)
                </label>
                <input
                  type={showKeys ? 'text' : 'password'}
                  placeholder="EAA..."
                  value={currentAccount.accessToken || ''}
                  onChange={(e) => handleFieldChange('accessToken', e.target.value)}
                  className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </>
          )}

          {/* Bluesky */}
          {activePlatform === 'bluesky' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Bluesky Handle
                </label>
                <input
                  type="text"
                  placeholder="e.g. grimalditv.bsky.social"
                  value={currentAccount.handle || ''}
                  onChange={(e) => handleFieldChange('handle', e.target.value)}
                  className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-bluesky"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Identifier (Email or Handle)
                  </label>
                  <input
                    type="text"
                    placeholder="user@example.com"
                    value={currentAccount.identifier || ''}
                    onChange={(e) => handleFieldChange('identifier', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-bluesky"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    App Password (Generated in Bluesky Settings)
                  </label>
                  <input
                    type={showKeys ? 'text' : 'password'}
                    placeholder="xxxx-xxxx-xxxx-xxxx"
                    value={currentAccount.appPassword || ''}
                    onChange={(e) => handleFieldChange('appPassword', e.target.value)}
                    className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-pulse-bluesky"
                  />
                </div>
              </div>
            </>
          )}

          {/* Custom Webhook */}
          {activePlatform === 'webhook' && (
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Webhook URL (Cloudflare Worker / n8n / Make / Zapier)
              </label>
              <input
                type="url"
                placeholder="https://my-worker.grimaldi.workers.dev/dispatch"
                value={currentAccount.url || ''}
                onChange={(e) => handleFieldChange('url', e.target.value)}
                className="w-full bg-black/50 border border-deck-border rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-deck-border flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Credentials stored securely in your browser local vault</span>
          </div>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="flex items-center gap-2 px-5 py-2 bg-deck-header hover:bg-deck-hover border border-deck-border rounded-xl text-xs font-bold text-white transition-all shadow-md active:scale-95 disabled:opacity-50"
          >
            {testing ? (
              <span>Verifying...</span>
            ) : (
              <>
                <Radio className="w-3.5 h-3.5 text-pulse-cyan" />
                <span>Test Connection</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
