import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Menu, X, StickyNote, Radio, Image, FileText, Users } from 'lucide-react';

const NAV_TABS = [
  { label: 'Dashboard', path: '/Dashboard', icon: LayoutDashboard },
  { label: 'Notes', path: '/Notes', icon: StickyNote },
  { label: 'Photos', path: '/FunnyPhotos', icon: Image },
  { label: 'Blog', path: '/Blog', icon: FileText },
  { label: 'Guests', path: '/Guests', icon: Users },
  { label: 'LIVE', path: '/Live', icon: Radio },
];

export default function Layout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path) =>
    path === '/Dashboard' ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-black text-white relative">
      <nav className="bg-black/95 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-5">
            <Link to="/Dashboard" className="flex items-center gap-3 shrink-0">
              <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-8 h-8 rounded-full object-cover" />
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              {NAV_TABS.map(({ label, path, icon: Icon }) => {
                const active = isActive(path);
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs tracking-wide transition-all ${
                      active
                        ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/50 font-black shadow-[0_0_15px_rgba(0,255,102,0.25)]'
                        : 'text-zinc-400 hover:text-[#00FF66] hover:bg-zinc-900 font-semibold'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-zinc-900 transition"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-zinc-950 border-r border-zinc-800 shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-8 h-8 rounded-full object-cover" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="space-y-0.5">
                {NAV_TABS.map(({ label, path, icon: Icon }) => {
                  const active = isActive(path);
                  return (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                        active
                          ? 'bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]/50 font-black shadow-[0_0_15px_rgba(0,255,102,0.25)]'
                          : 'text-zinc-400 hover:text-[#00FF66] hover:bg-zinc-900 font-semibold'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-semibold text-sm">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <main>
        <Outlet />
      </main>
    </div>
  );
}
