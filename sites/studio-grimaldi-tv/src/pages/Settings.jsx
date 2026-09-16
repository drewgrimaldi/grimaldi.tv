import React from 'react';
import { Link } from 'react-router-dom';
import { Settings, Radio, ExternalLink } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-white/[0.04]">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
          <div className="flex items-center gap-3 mb-1">
            <Settings className="w-4 h-4 text-slate-500" />
            <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">System Configuration</p>
          </div>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight">Settings</h1>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 space-y-4 max-w-2xl">
        <div className="bg-[#080d1a] border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.05]">
            <h2 className="text-white font-black text-xs uppercase tracking-[0.2em]">Live Stream Inputs</h2>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {[
              { label: 'Premium Stream', path: '/PremiumStream', desc: 'Cloudflare Live Input configuration' },
              { label: 'Saturday Stream', path: '/SaturdayStream', desc: 'Cloudflare Live Input configuration' },
            ].map(({ label, path, desc }) => (
              <Link key={path} to={path} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition group">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-center">
                    <Radio className="w-4 h-4 text-red-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm group-hover:text-red-400 transition">{label}</p>
                    <p className="text-slate-600 text-xs">{desc}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-700 group-hover:text-slate-400 transition" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-[#080d1a] border border-white/[0.06] rounded-2xl p-6">
          <h2 className="text-white font-black text-xs uppercase tracking-[0.2em] mb-4">About</h2>
          <p className="text-slate-600 text-sm">The Drew Grimaldi Podcast — Studio OS</p>
          <p className="text-slate-700 text-xs mt-1">Private broadcast command center</p>
        </div>
      </div>
    </div>
  );
}
