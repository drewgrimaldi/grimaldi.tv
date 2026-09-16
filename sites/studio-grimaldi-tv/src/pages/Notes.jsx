import React from 'react';
import { StickyNote } from 'lucide-react';
import ShowNotes from '@/components/ShowNotes';

export default function Notes() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
      <div className="border-b border-zinc-800 bg-gradient-to-r from-[#00FF66]/10 via-black to-transparent">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
          <div className="flex items-center gap-2.5 mb-1.5">
            <StickyNote className="w-4 h-4 text-[#00FF66] drop-shadow-[0_0_6px_rgba(0,255,102,0.8)]" />
            <p className="text-[#00FF66] text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-[0_0_8px_rgba(0,255,102,0.4)]">Show Prep</p>
          </div>
          <div className="flex items-center gap-3.5">
            <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
            <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Notes</h1>
          </div>
          <p className="text-zinc-400 text-xs md:text-sm mt-1">Episode notes, links, and talking points</p>
        </div>
      </div>
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
        <ShowNotes />
      </div>
    </div>
  );
}
