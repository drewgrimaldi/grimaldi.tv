import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, Copy, Shield, Key, Sparkles } from 'lucide-react';
import { useToast } from '../ui/Toast';

export const APISetupGuide = ({ initialPlatform = 'twitter' }) => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState(initialPlatform);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    addToast({ title: 'Copied!', message: 'Snippet copied to clipboard', type: 'success' });
  };

  return (
    <div className="space-y-6 text-gray-200">
      {/* Header Description */}
      <div className="p-4 bg-pulse-red/10 border border-pulse-red/20 rounded-2xl flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-pulse-red flex-shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <h4 className="font-bold text-white text-sm">How Pulse Stays 100% Free Forever</h4>
          <p className="text-gray-300 leading-relaxed">
            By connecting directly to the official developer APIs provided for free by X, Meta, and Bluesky, you bypass expensive monthly SaaS tools (like Buffer or Hootsuite) with zero hosting or subscription costs!
          </p>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="flex gap-2 p-1.5 bg-deck-card rounded-xl border border-deck-border">
        {[
          { key: 'twitter', name: '1. X (Twitter) Guide' },
          { key: 'facebook_page', name: '2. Facebook Page Guide' },
          { key: 'bluesky', name: '3. Bluesky Guide' },
          { key: 'webhook', name: '4. Cloudflare Worker' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-deck-header text-white border border-deck-border shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="p-5 bg-deck-card border border-deck-border rounded-2xl space-y-4 text-xs">
        {/* X (Twitter) Guide */}
        {activeTab === 'twitter' && (
          <div className="space-y-3 leading-relaxed">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span>X (Twitter) Developer API Setup</span>
              <a
                href="https://developer.x.com/en/portal/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pulse-twitter hover:underline flex items-center gap-1 text-xs"
              >
                <span>developer.x.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </h3>

            <ol className="list-decimal pl-4 space-y-2 text-gray-300">
              <li>
                Sign in to the <a href="https://developer.x.com" target="_blank" className="text-pulse-cyan underline">X Developer Portal</a> with your <strong>@GrimaldiTV</strong> account.
              </li>
              <li>
                Under <strong>Projects & Apps</strong>, select or create a new free app (e.g. "Pulse Grimaldi TV").
              </li>
              <li>
                In <strong>User Authentication Settings</strong>, enable <strong>OAuth 1.0a</strong> or <strong>OAuth 2.0</strong> with <strong>Read and Write</strong> permissions.
              </li>
              <li>
                Navigate to the <strong>Keys and Tokens</strong> tab.
              </li>
              <li>
                Generate your <strong>Bearer Token</strong>, <strong>API Key & Secret</strong>, and <strong>Access Token & Secret</strong>.
              </li>
              <li>
                Copy the Bearer Token and paste it into Pulse Settings under X (Twitter).
              </li>
            </ol>

            <div className="p-3 bg-black/50 border border-deck-border rounded-xl font-mono text-[11px] text-gray-300">
              <span className="text-gray-500">// Free Tier Capability:</span>
              <br />
              <span className="text-emerald-400">POST /2/tweets</span> up to 1,500 free posts/month!
            </div>
          </div>
        )}

        {/* Facebook Page Guide */}
        {activeTab === 'facebook_page' && (
          <div className="space-y-3 leading-relaxed">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span>Facebook Page Access Token Setup</span>
              <a
                href="https://developers.facebook.com/apps"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pulse-facebook hover:underline flex items-center gap-1 text-xs"
              >
                <span>developers.facebook.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </h3>

            <ol className="list-decimal pl-4 space-y-2 text-gray-300">
              <li>
                Go to <a href="https://developers.facebook.com" target="_blank" className="text-pulse-cyan underline">Meta for Developers</a> and create a <strong>Business</strong> app.
              </li>
              <li>
                Open the <strong>Graph API Explorer</strong> tool from the top menu.
              </li>
              <li>
                In <strong>User or Page Token</strong>, select your Facebook Page (e.g., "Dennis Grimaldi TV").
              </li>
              <li>
                Add the permissions: <code className="text-pulse-cyan font-mono bg-black/40 px-1 py-0.5 rounded">pages_manage_posts</code>, <code className="text-pulse-cyan font-mono bg-black/40 px-1 py-0.5 rounded">pages_read_engagement</code>, and <code className="text-pulse-cyan font-mono bg-black/40 px-1 py-0.5 rounded">publish_to_groups</code>.
              </li>
              <li>
                Click <strong>Generate Access Token</strong> and grant permissions.
              </li>
              <li>
                Copy your <strong>Page ID</strong> and <strong>Permanent Page Access Token</strong> into Pulse Settings.
              </li>
            </ol>
          </div>
        )}

        {/* Bluesky Guide */}
        {activeTab === 'bluesky' && (
          <div className="space-y-3 leading-relaxed">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <span>Bluesky App Password Setup</span>
              <a
                href="https://bsky.app/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pulse-bluesky hover:underline flex items-center gap-1 text-xs"
              >
                <span>bsky.app/settings</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </h3>

            <ol className="list-decimal pl-4 space-y-2 text-gray-300">
              <li>Open your Bluesky app or browser and go to <strong>Settings</strong>.</li>
              <li>Scroll to <strong>Privacy and Security</strong> &gt; <strong>App Passwords</strong>.</li>
              <li>Click <strong>Add App Password</strong> and label it "Pulse Command Deck".</li>
              <li>Copy the generated 16-character code (e.g., <code className="text-pulse-gold font-mono">xxxx-xxxx-xxxx-xxxx</code>) and enter your handle and password into Pulse.</li>
            </ol>
          </div>
        )}

        {/* Webhook Guide */}
        {activeTab === 'webhook' && (
          <div className="space-y-3 leading-relaxed">
            <h3 className="font-bold text-base text-white">Cloudflare Worker Webhook Snippet</h3>
            <p className="text-gray-300">
              Deploy this tiny 100% free Cloudflare Worker to receive JSON payloads whenever you hit broadcast:
            </p>
            <div className="relative p-3 bg-black/60 border border-deck-border rounded-xl font-mono text-[11px] text-gray-200 overflow-x-auto">
              <button
                onClick={() => copyCode(`export default {
  async fetch(request) {
    const payload = await request.json();
    console.log("Pulse Event:", payload);
    return new Response(JSON.stringify({ status: "success", received: true }), {
      headers: { "content-type": "application/json" }
    });
  }
};`)}
                className="absolute top-2 right-2 px-2 py-1 bg-deck-card hover:bg-deck-hover border border-deck-border rounded text-[10px] text-gray-300"
              >
                Copy Snippet
              </button>
              <pre>{`export default {
  async fetch(request) {
    const payload = await request.json();
    console.log("Pulse Event:", payload);
    return new Response(JSON.stringify({ status: "success", received: true }), {
      headers: { "content-type": "application/json" }
    });
  }
};`}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
