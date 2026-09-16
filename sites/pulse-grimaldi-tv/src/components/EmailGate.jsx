import React, { useState } from 'react';
import { Activity, Lock } from 'lucide-react';

export default function EmailGate({ onUnlock }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Login failed.');
      onUnlock();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-background flex items-center justify-center px-5 py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,45,85,0.18),transparent_55%)]" />
      <div className="relative w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pulse-red to-pink-700 flex items-center justify-center shadow-glow-red border border-white/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[11px] tracking-[0.22em] text-pulse-gold font-bold">GRIMALDI.TV</p>
            <h1 className="text-3xl font-black tracking-tight leading-none">PULSE</h1>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-pulse-red/15 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-pulse-red" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Locked</h2>
          <p className="text-sm text-slate-400 mb-6">
            Pulse is not public yet. Sign in to open the deck.
          </p>
          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <input
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full h-11 rounded-xl bg-black/50 border border-white/10 px-3 text-sm outline-none focus:border-pulse-red"
              required
            />
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-11 rounded-xl bg-black/50 border border-white/10 px-3 text-sm outline-none focus:border-pulse-red"
              required
            />
            {error && <p className="text-pulse-red text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-pulse-red hover:bg-pink-600 font-bold tracking-wide disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
