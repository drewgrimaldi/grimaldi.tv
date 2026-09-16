import React from 'react';
import { Link } from 'react-router-dom';
import { StickyNote, Image, FileText, Radio, Users } from 'lucide-react';

const QUICK_ACTIONS = [
  {
    label: 'PODCAST NOTES & LINKS',
    sub: 'Manage links and notes log',
    icon: StickyNote,
    path: '/Notes',
    cardClass: 'border-zinc-800 hover:border-[#00FF66] hover:shadow-[0_0_25px_rgba(0,255,102,0.35)]',
    iconClass: 'text-zinc-400 group-hover:text-[#00FF66] group-hover:drop-shadow-[0_0_8px_rgba(0,255,102,0.7)]'
  },
  {
    label: 'UPLOAD PHOTOS',
    sub: 'Upload and organize assets',
    icon: Image,
    path: '/FunnyPhotos',
    cardClass: 'border-zinc-800 hover:border-[#00FF66] hover:shadow-[0_0_25px_rgba(0,255,102,0.35)]',
    iconClass: 'text-zinc-400 group-hover:text-[#00FF66] group-hover:drop-shadow-[0_0_8px_rgba(0,255,102,0.7)]'
  },
  {
    label: 'BLOG',
    sub: 'Publish blog updates',
    icon: FileText,
    path: '/Blog',
    cardClass: 'border-zinc-800 hover:border-[#00FF66] hover:shadow-[0_0_25px_rgba(0,255,102,0.35)]',
    iconClass: 'text-zinc-400 group-hover:text-[#00FF66] group-hover:drop-shadow-[0_0_8px_rgba(0,255,102,0.7)]'
  },
  {
    label: 'GUESTS & INTAKE',
    sub: 'Manage podcast guests & topics',
    icon: Users,
    path: '/Guests',
    cardClass: 'border-zinc-800 hover:border-[#00FF66] hover:shadow-[0_0_25px_rgba(0,255,102,0.35)]',
    iconClass: 'text-zinc-400 group-hover:text-[#00FF66] group-hover:drop-shadow-[0_0_8px_rgba(0,255,102,0.7)]'
  },
  {
    label: 'LIVE',
    sub: 'Broadcast studio controls',
    icon: Radio,
    path: '/Live',
    cardClass: 'border-zinc-800 hover:border-[#00FF66] hover:shadow-[0_0_25px_rgba(0,255,102,0.35)]',
    iconClass: 'text-zinc-400 group-hover:text-[#00FF66] group-hover:drop-shadow-[0_0_8px_rgba(0,255,102,0.7)]'
  },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 space-y-8">
        <div className="flex flex-col items-center text-center py-6">
          <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden transition duration-300 group mb-4">
            <img
              src="/drew-grimaldi-podcast-logo.jpg"
              alt="The Drew Grimaldi Podcast"
              className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Quick Command Action Tiles */}
        <div>
          <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-black mb-3">Command Actions</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {QUICK_ACTIONS.map(({ label, sub, icon: Icon, path, cardClass, iconClass }) => (
              <Link key={label} to={path}>
                <div className={`relative overflow-hidden rounded-2xl p-6 border transition-all hover:scale-[1.02] cursor-pointer h-full group text-center flex flex-col items-center justify-center bg-zinc-950 ${cardClass}`}>
                  <Icon className={`w-6 h-6 mb-3 transition ${iconClass}`} />
                  <p className="font-black text-xs tracking-wider uppercase leading-tight text-white group-hover:text-[#00FF66] transition-colors">{label}</p>
                  <p className="text-[10px] mt-1 text-zinc-400">{sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
