import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  LogOut,
  MessageSquare,
  Share2,
  Trash2,
  Upload,
  User,
  Video,
} from "lucide-react";

const SUPABASE_URL = "https://aothechsdfvjrxvrbrhm.supabase.co";
const SUPABASE_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY";

const supabaseHeaders = {
  apikey: SUPABASE_ANON,
  Authorization: `Bearer ${SUPABASE_ANON}`,
};

const SESSION_KEY = "grimaldi_guest_session";

const NAV_PODCAST = [
  { href: "https://grimaldi.tv/", label: "HOME" },
  { href: "https://live.grimaldi.tv/", label: "⭐ LIVE BROADCAST" },
  { href: "https://grimaldi.tv/Episodes", label: "EPISODES" },
  { href: "https://grimaldi.tv/FunnyPhotos", label: "PHOTO GALLERY" },
  { href: "https://grimaldi.tv/Blog", label: "BLOG" },
  { href: "https://grimaldi.tv/Store", label: "PODCAST MERCHANDISE" },
  { href: "https://vault.grimaldi.tv/", label: "CLIP VAULT" },
  { href: "https://grimaldi.tv/PressEvents", label: "PRESS & UPCOMING GUESTS" },
];

const NAV_SPORTS = [
  { href: "https://ai.grimaldi.tv/", label: "⭐ LAUNCH SPORTS ANALYZER", external: true },
  { href: "https://football.grimaldi.tv/", label: "FOOTBALL (NCAAF/NFL)" },
  { href: "https://mlb.grimaldi.tv/", label: "BASEBALL (MLB)" },
  { href: "https://basketball.grimaldi.tv/", label: "Basketball" },
  { href: "https://ufc.grimaldi.tv/", label: "UFC / MMA" },
  { href: "https://wnba.grimaldi.tv/", label: "WNBA" },
  { href: "https://tennis.grimaldi.tv/", label: "TENNIS (ATP/WTA)" },
  { href: "https://dennis.grimaldi.tv/", label: "LIB NEWS" },
  { href: "https://trivia.grimaldi.tv/", label: "TRIVIA" },
];

function inputClass() {
  return "w-full bg-black border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/50";
}

function queryParam(name: string) {
  return new URLSearchParams(window.location.search).get(name) || "";
}

async function rest(path: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      ...supabaseHeaders,
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) throw new Error(json?.message || `Request failed (${res.status})`);
  return json;
}

async function hashPassword(password: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function loginGuest(username: string, password: string, inviteGuestId?: string) {
  const user = username.trim().toLowerCase();
  if (!user || !password) throw new Error("Enter the username and password Drew gave you.");

  const userRows = await rest(
    `podcast_settings?select=key,value&key=eq.${encodeURIComponent(`guest_user_${user}`)}`
  );
  const guestId = userRows?.[0]?.value;
  if (!guestId) throw new Error("Wrong username or password.");
  if (inviteGuestId && inviteGuestId !== guestId) {
    throw new Error("This invite link is for a different guest.");
  }

  const passRows = await rest(
    `podcast_settings?select=value&key=eq.${encodeURIComponent(`guest_pass_${guestId}`)}`
  );
  const expected = passRows?.[0]?.value;
  const actual = await hashPassword(password);
  if (!expected || expected !== actual) throw new Error("Wrong username or password.");

  const rows = await rest(`podcast_guests?id=eq.${encodeURIComponent(guestId)}&select=*`);
  const guest = rows?.[0];
  if (!guest) throw new Error("Guest profile not found. Ask Drew to resend your link.");
  return { ...guest, username: user };
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [guest, setGuest] = useState<any>(null);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [name, setName] = useState("");
  const [pronunciation, setPronunciation] = useState("");
  const [title, setTitle] = useState("");
  const [comments, setComments] = useState("");
  const [topics, setTopics] = useState("");
  const [socials, setSocials] = useState("");
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([]);
  const [meetLink, setMeetLink] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hydrate = (row: any) => {
    setGuest(row);
    setName(row.name || "");
    setPronunciation(row.pronunciation || "");
    setTitle(row.title || "");
    setComments(row.comments || "");
    setTopics(row.topics || "");
    setSocials(row.socials || "");
    setPhotos(Array.isArray(row.photos) ? row.photos : []);
    setMeetLink(row.meet_link || "");
  };

  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (parsed?.id && parsed?.auth) hydrate(parsed);
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  useEffect(() => {
    if (!guest?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const rows = await rest(`podcast_guests?id=eq.${encodeURIComponent(guest.id)}&select=*`);
        if (!cancelled && rows?.[0]?.meet_link) setMeetLink(rows[0].meet_link);
      } catch {
        /* keep current */
      }
    })();
    const timer = window.setInterval(async () => {
      try {
        const rows = await rest(`podcast_guests?id=eq.${encodeURIComponent(guest.id)}&select=meet_link`);
        if (rows?.[0]?.meet_link) setMeetLink(rows[0].meet_link);
      } catch {
        /* ignore */
      }
    }, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [guest?.id]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const row = await loginGuest(username, password, queryParam("g") || undefined);
      const session = { ...row, auth: true };
      hydrate(session);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (err: any) {
      setLoginError(err.message || "Could not sign in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem(SESSION_KEY);
    setGuest(null);
    setSubmitted(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos((prev) => [...prev, { name: file.name, url: event.target?.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guest?.id || !name.trim() || sending) return;
    setSending(true);
    try {
      const updated = {
        name,
        pronunciation,
        title,
        comments,
        topics,
        photos,
        socials,
        updated_at: new Date().toISOString(),
      };
      await rest(`podcast_guests?id=eq.${encodeURIComponent(guest.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(updated),
      });
      const next = { ...guest, ...updated };
      hydrate(next);
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSubmitted(true);
    } catch (err: any) {
      alert(err.message || "Could not save. Try again.");
    } finally {
      setSending(false);
    }
  };

  const copyMeetLink = () => {
    if (!meetLink) return;
    navigator.clipboard.writeText(meetLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <header id="grimaldi-unified-nav">
        <button className="menu-toggle-btn" type="button" aria-label="Open Navigation Menu" onClick={() => setMenuOpen(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
        <a href="https://grimaldi.tv/" id="grimaldi-nav-logo">
          <img src="/grimaldi-logo-flag.jpg" alt="GRIMALDI.TV" />
        </a>
      </header>

      <a href="https://mypillow.com/GRIM" target="_blank" rel="noopener noreferrer" id="static-promo-banner">
        USE PROMO CODE: <strong>GRIM</strong> AT MYPILLOW.COM FOR MAXIMUM DISCOUNTS
      </a>

      <div id="grimaldiMenuBackdrop" className={menuOpen ? "open" : ""} onClick={() => setMenuOpen(false)} />
      <aside id="grimaldiMenuDrawer" className={menuOpen ? "open" : ""}>
        <div className="drawer-header">
          <span className="drawer-title">MENU</span>
          <button className="drawer-close-btn" type="button" onClick={() => setMenuOpen(false)}>✕</button>
        </div>
        <nav>
          <div className="drawer-section-title">THE DREW GRIMALDI PODCAST</div>
          {NAV_PODCAST.map((item) => (
            <a key={item.href} href={item.href} className="grit-nav-link">{item.label}</a>
          ))}
          <div className="drawer-section-title">SPORTS</div>
          {NAV_SPORTS.map((item) => (
            <a key={item.href} href={item.href} className="grit-nav-link" {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      <main className="max-w-3xl mx-auto px-4 py-8 w-full flex-1 space-y-6">
        {!guest ? (
          <form onSubmit={handleLogin} className="rounded-2xl bg-zinc-950 border border-white/10 p-8 space-y-5 max-w-md mx-auto">
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-zinc-400">The Drew Grimaldi Podcast</p>
            <h1 className="text-2xl font-black uppercase tracking-tight">Guest login</h1>
            <p className="text-sm text-zinc-400">
              Use the username and password Drew created for you. You will only see your Meet link and your form.
            </p>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Username</label>
              <input
                className={inputClass()}
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Password</label>
              <input
                className={inputClass()}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
              />
            </div>
            {loginError && <p className="text-sm text-red-400">{loginError}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 font-black text-sm uppercase tracking-wider"
            >
              {loggingIn ? "Checking…" : "Continue"}
            </button>
          </form>
        ) : submitted ? (
          <div className="rounded-2xl bg-zinc-950 border border-white/10 p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-600/20 border border-red-500/50 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-red-400" />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wide">Got it, {name || "guest"}</h1>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Your details are on Drew’s studio desk. Use your Meet link below when it is time to record.
              </p>
            </div>
            <MeetBox meetLink={meetLink} copiedLink={copiedLink} onCopy={copyMeetLink} />
            <button type="button" onClick={() => setSubmitted(false)} className="text-xs text-zinc-500 hover:text-white underline">
              Edit your details
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl bg-zinc-950 border border-white/10 p-6 sm:p-8 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.25em] text-zinc-400">The Drew Grimaldi Podcast</p>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase mt-1">Hi {name || "guest"}</h1>
                  <p className="text-sm text-zinc-400 mt-2">This page is only yours. Headshots, topics, and your Google Meet link.</p>
                </div>
                <button type="button" onClick={signOut} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 shrink-0">
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </div>
              <MeetBox meetLink={meetLink} copiedLink={copiedLink} onCopy={copyMeetLink} />
            </div>

            <form onSubmit={handleSubmit} className="rounded-2xl bg-zinc-950 border border-white/10 p-6 sm:p-8 space-y-6">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-base font-bold uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4" /> Your details
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Name <span className="text-red-500">*</span></label>
                  <input className={inputClass()} required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Title / company</label>
                  <input className={inputClass()} value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Pronunciation</label>
                  <input className={inputClass()} value={pronunciation} onChange={(e) => setPronunciation(e.target.value)} />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" /> Photos & headshots
                </label>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full border border-dashed border-white/20 hover:border-white/50 rounded-xl p-6 text-center bg-black">
                  <Upload className="w-5 h-5 mx-auto mb-2" />
                  <p className="text-sm font-bold">Click to upload</p>
                </button>
                <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
                {photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative group rounded-lg overflow-hidden border border-white/15 aspect-square">
                        <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== index))} className="absolute top-1.5 right-1.5 p-1 bg-black/80 hover:bg-red-600 rounded-md">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider">Topics to cover</label>
                <textarea rows={4} className={inputClass()} value={topics} onChange={(e) => setTopics(e.target.value)} />
              </div>
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" /> Notes for Drew
                </label>
                <textarea rows={3} className={inputClass()} value={comments} onChange={(e) => setComments(e.target.value)} />
              </div>
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <label className="block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Share2 className="w-4 h-4" /> Socials & website
                </label>
                <input className={inputClass()} value={socials} onChange={(e) => setSocials(e.target.value)} />
              </div>

              <button type="submit" disabled={sending} className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                {sending ? "Saving…" : "Submit to Drew"}
              </button>
            </form>
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} GRIMALDI.TV
      </footer>
    </div>
  );
}

function MeetBox({
  meetLink,
  copiedLink,
  onCopy,
}: {
  meetLink: string;
  copiedLink: boolean;
  onCopy: () => void;
}) {
  if (!meetLink) {
    return (
      <div className="p-4 rounded-xl bg-black border border-white/10 text-sm text-zinc-400">
        Drew has not assigned your Google Meet link yet.
      </div>
    );
  }
  return (
    <div className="p-4 rounded-xl bg-black border border-white/10 space-y-3 text-left">
      <div className="flex items-center gap-2 text-xs uppercase font-bold tracking-wider">
        <Video className="w-4 h-4" /> Your Google Meet
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="w-full flex-1 bg-zinc-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-xs font-mono text-zinc-300 truncate">{meetLink}</div>
        <div className="flex w-full sm:w-auto gap-2">
          <button type="button" onClick={onCopy} className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg border border-white/15 text-xs font-bold uppercase">
            <Copy className="w-3.5 h-3.5 inline mr-1" />
            {copiedLink ? "Copied" : "Copy"}
          </button>
          <a href={meetLink} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase tracking-wider">
            Join Meet <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default App;
