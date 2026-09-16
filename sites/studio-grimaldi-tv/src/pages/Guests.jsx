import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/api/base44Client';
import { 
  Users, 
  Plus, 
  Search, 
  ExternalLink, 
  Copy, 
  Check, 
  Video, 
  Image as ImageIcon, 
  Trash2, 
  Edit3, 
  Download, 
  Sparkles, 
  MessageSquare, 
  Share2, 
  Eye, 
  RefreshCw, 
  Link as LinkIcon 
} from 'lucide-react';

export default function Guests() {
  const qc = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [editingGuest, setEditingGuest] = useState(null);
  const [isAddingGuest, setIsAddingGuest] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [copiedInviteId, setCopiedInviteId] = useState(null);
  const [activeGuestId, setActiveGuestId] = useState(null);

  // Global Meet Link state
  const [globalMeetLink, setGlobalMeetLink] = useState('https://meet.google.com/abc-defg-hij');
  const [isEditingGlobalMeet, setIsEditingGlobalMeet] = useState(false);
  const [tempGlobalMeet, setTempGlobalMeet] = useState('');
  const [savingGlobalMeet, setSavingGlobalMeet] = useState(false);
  const [copiedGlobalMeet, setCopiedGlobalMeet] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    pronunciation: '',
    title: '',
    topics: '',
    comments: '',
    socials: '',
    meet_link: '',
    photos: []
  });

  const guestInviteUrl = (guest) => `https://guest.grimaldi.tv/?g=${encodeURIComponent(guest?.id || '')}`;

  const hashPassword = async (password) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const userKey = (username) => `guest_user_${String(username || '').trim().toLowerCase()}`;

  const saveGuestAuth = async (guestId, username, password, previousUsername) => {
    const user = String(username || '').trim().toLowerCase();
    if (!guestId || !user) return;
    const now = new Date().toISOString();
    const prev = String(previousUsername || '').trim().toLowerCase();
    if (prev && prev !== user) {
      await supabase.from('podcast_settings').delete().eq('key', userKey(prev));
    }
    await supabase.from('podcast_settings').upsert({ key: userKey(user), value: guestId, updated_at: now });
    await supabase.from('podcast_settings').upsert({ key: `guest_uname_${guestId}`, value: user, updated_at: now });
    if (password) {
      await supabase.from('podcast_settings').upsert({
        key: `guest_pass_${guestId}`,
        value: await hashPassword(password),
        updated_at: now,
      });
    }
  };

  // Fetch Global Meet Link from Supabase
  const { data: meetSetting, refetch: refetchMeet } = useQuery({
    queryKey: ['podcast_default_meet_link'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcast_settings')
        .select('value')
        .eq('key', 'default_meet_link')
        .single();
      if (data?.value) {
        setGlobalMeetLink(data.value);
        setTempGlobalMeet(data.value);
      }
      return data?.value || 'https://meet.google.com/abc-defg-hij';
    }
  });

  const handleSaveGlobalMeet = async () => {
    let cleanUrl = tempGlobalMeet.trim();
    if (cleanUrl && !cleanUrl.startsWith('http')) {
      cleanUrl = 'https://' + cleanUrl;
    }
    setSavingGlobalMeet(true);
    try {
      await supabase
        .from('podcast_settings')
        .upsert({ key: 'default_meet_link', value: cleanUrl, updated_at: new Date().toISOString() });
      setGlobalMeetLink(cleanUrl);
      setIsEditingGlobalMeet(false);
      qc.invalidateQueries(['podcast_default_meet_link']);
    } catch (e) {
      console.error(e);
      alert('Error updating Google Meet link: ' + e.message);
    } finally {
      setSavingGlobalMeet(false);
    }
  };

  const handleCopyGlobalMeet = () => {
    navigator.clipboard.writeText(globalMeetLink);
    setCopiedGlobalMeet(true);
    setTimeout(() => setCopiedGlobalMeet(false), 2000);
  };

  // Fetch guests from Supabase
  const { data: guests = [], isLoading, refetch } = useQuery({
    queryKey: ['podcast_guests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('podcast_guests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching guests:', error);
        return [];
      }
      const { data: logins } = await supabase
        .from('podcast_settings')
        .select('key,value')
        .like('key', 'guest_uname_%');
      const usernameById = {};
      (logins || []).forEach((row) => {
        const id = String(row.key || '').replace('guest_uname_', '');
        if (id) usernameById[id] = row.value;
      });
      return (data || []).map((g) => ({ ...g, username: usernameById[g.id] || '' }));
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (newGuest) => {
      const { username, password, email: _email, ...row } = newGuest;
      const { data, error } = await supabase.from('podcast_guests').insert(row).select();
      if (error) throw error;
      const created = data?.[0];
      if (created?.id) await saveGuestAuth(created.id, username, password);
      return created;
    },
    onSuccess: (created) => {
      qc.invalidateQueries(['podcast_guests']);
      setIsAddingGuest(false);
      if (created?.id) setActiveGuestId(created.id);
      resetForm();
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, updates, previousUsername }) => {
      const { username, password, email: _email, ...row } = updates;
      const { data, error } = await supabase
        .from('podcast_guests')
        .update({ ...row, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select();
      if (error) throw error;
      await saveGuestAuth(id, username, password, previousUsername);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries(['podcast_guests']);
      setEditingGuest(null);
      resetForm();
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from('podcast_guests').delete().eq('id', id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries(['podcast_guests']);
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      password: '',
      pronunciation: '',
      title: '',
      topics: '',
      comments: '',
      socials: '',
      meet_link: '',
      photos: []
    });
  };

  const handleOpenEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name || '',
      username: guest.username || '',
      password: '',
      pronunciation: guest.pronunciation || '',
      title: guest.title || '',
      topics: guest.topics || '',
      comments: guest.comments || '',
      socials: guest.socials || '',
      meet_link: guest.meet_link || '',
      photos: Array.isArray(guest.photos) ? guest.photos : []
    });
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Guest name is required.');
      return;
    }
    if (!formData.username.trim()) {
      alert('Guest username is required.');
      return;
    }
    if (!editingGuest && !formData.password) {
      alert('Set a password for this guest.');
      return;
    }

    if (editingGuest) {
      updateMutation.mutate({
        id: editingGuest.id,
        updates: formData,
        previousUsername: editingGuest.username,
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const copyGuestBrief = (guest) => {
    const brief = `=== GUEST BRIEF: ${guest.name.toUpperCase()} ===
Title: ${guest.title || 'N/A'}
Pronunciation: ${guest.pronunciation ? `"${guest.pronunciation}"` : 'Standard'}
Socials: ${guest.socials || 'N/A'}

TOPICS TO DISCUSS:
${guest.topics || 'None provided'}

NOTES & PROMOS:
${guest.comments || 'None provided'}
`;
    navigator.clipboard.writeText(brief);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyGuestInvite = (guest) => {
    navigator.clipboard.writeText(guestInviteUrl(guest));
    setCopiedInviteId(guest.id);
    setTimeout(() => setCopiedInviteId(null), 2000);
  };

  // Filter guests strictly by search
  const filteredGuests = guests.filter((g) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (g.name && g.name.toLowerCase().includes(term)) ||
      (g.title && g.title.toLowerCase().includes(term)) ||
      (g.topics && g.topics.toLowerCase().includes(term)) ||
      (g.comments && g.comments.toLowerCase().includes(term)) ||
      (g.username && g.username.toLowerCase().includes(term))
    );
  });

  const activeGuest =
    filteredGuests.find((g) => g.id === activeGuestId) || filteredGuests[0] || null;

  useEffect(() => {
    if (!filteredGuests.length) return;
    if (!filteredGuests.some((g) => g.id === activeGuestId)) {
      setActiveGuestId(filteredGuests[0].id);
    }
  }, [filteredGuests, activeGuestId]);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
      {/* Header Banner */}
      <div className="border-b border-zinc-800 bg-gradient-to-r from-[#00FF66]/10 via-black to-transparent">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <Users className="w-4 h-4 text-[#00FF66] drop-shadow-[0_0_6px_rgba(0,255,102,0.8)]" />
                <p className="text-[#00FF66] text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-[0_0_8px_rgba(0,255,102,0.4)]">Guest Intake</p>
              </div>
              <div className="flex items-center gap-3.5">
                <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Podcast Guests</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00FF66]/15 border border-[#00FF66]/40 text-[#00FF66] text-xs font-black">
                    {guests.length}
                  </span>
                </div>
              </div>
              <p className="text-zinc-400 text-xs md:text-sm mt-1">
                Guest intake profiles, talking points, headshots, and live Google Meet coordination
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => {
                  resetForm();
                  setIsAddingGuest(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00FF66] hover:bg-[#33ff85] text-black text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,255,102,0.4)] hover:shadow-[0_0_30px_rgba(0,255,102,0.6)]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Guest</span>
              </button>
            </div>
          </div>


        </div>
      </div>

      {/* Main Guest Content */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Search Bar */}
        <div className="flex items-center justify-between gap-3 bg-zinc-950 border border-zinc-800 p-3 rounded-2xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search guests by name, title, talking points, comments..."
              className="w-full bg-black border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#00FF66]"
            />
          </div>

          <button
            onClick={() => refetch()}
            className="p-2 rounded-xl bg-black hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-[#00FF66] transition-colors shrink-0"
            title="Refresh Guests"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-[#00FF66]/20 border-t-[#00FF66] rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-zinc-500 font-mono">Loading guests...</p>
          </div>
        ) : filteredGuests.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950 border border-dashed border-zinc-800 rounded-2xl space-y-3">
            <Users className="w-10 h-10 text-zinc-700 mx-auto" />
            <h3 className="text-base font-bold text-white uppercase">No Guests Found</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              {searchTerm ? "No guests match your search criteria." : "No guest submissions yet. Share your guest.grimaldi.tv link with guests or add one manually!"}
            </p>
            <button
              onClick={() => {
                resetForm();
                setIsAddingGuest(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00FF66] hover:bg-[#33ff85] text-black text-xs font-black uppercase tracking-wider mt-2 shadow-[0_0_15px_rgba(0,255,102,0.4)]"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Guest
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {filteredGuests.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGuestId(g.id)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border ${
                    (activeGuest?.id || filteredGuests[0]?.id) === g.id
                      ? 'bg-[#00FF66] text-black border-[#00FF66]'
                      : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-[#00FF66]/50'
                  }`}
                >
                  {g.name || 'Guest'}
                </button>
              ))}
            </div>
            {(() => {
              const guest = activeGuest || filteredGuests[0];
              const photos = Array.isArray(guest.photos) ? guest.photos : [];

              return (
                <div
                  key={guest.id}
                  className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 space-y-5 shadow-2xl relative group flex flex-col justify-between"
                >
                  {/* Top Bar: Name, Title, Pronunciation */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-800">
                      <div className="flex items-start gap-3.5">
                        {/* Avatar / First Photo Preview */}
                        {photos.length > 0 ? (
                          <div 
                            onClick={() => setSelectedPhoto(photos[0].url)}
                            className="w-14 h-14 rounded-xl overflow-hidden border border-zinc-700 hover:border-[#00FF66] shrink-0 cursor-pointer bg-black"
                          >
                            <img src={photos[0].url} alt={guest.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#00FF66] font-black text-lg shrink-0 shadow-[0_0_10px_rgba(0,255,102,0.2)]">
                            {guest.name ? guest.name.charAt(0).toUpperCase() : 'G'}
                          </div>
                        )}

                        <div>
                          <h3 className="text-xl font-black text-white tracking-tight">{guest.name}</h3>
                          {guest.username && (
                            <p className="text-xs text-zinc-300 font-mono mt-0.5">login: {guest.username}</p>
                          )}
                          {guest.title && (
                            <p className="text-xs text-zinc-400 font-semibold mt-0.5">{guest.title}</p>
                          )}
                          {guest.pronunciation && (
                            <p className="text-xs text-amber-400/90 font-mono italic mt-0.5 flex items-center gap-1">
                              <span>Pronunciation:</span>
                              <strong className="text-amber-300">"{guest.pronunciation}"</strong>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Google Meet Connection Bar */}
                    {guest.meet_link && (
                      <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black border border-zinc-800">
                        <div className="flex items-center gap-2 text-xs text-zinc-300 truncate">
                          <Video className="w-4 h-4 text-[#00FF66] shrink-0 drop-shadow-[0_0_4px_rgba(0,255,102,0.6)]" />
                          <span className="font-mono text-[11px] truncate text-zinc-300">{guest.meet_link}</span>
                        </div>
                        <a
                          href={guest.meet_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00FF66] hover:bg-[#33ff85] text-black text-xs font-black uppercase tracking-wider shrink-0 transition-colors shadow-[0_0_10px_rgba(0,255,102,0.3)]"
                        >
                          <span>Join Meet</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {/* Topics to Discuss / Tops */}
                    {guest.topics && (
                      <div className="p-4 rounded-xl bg-black border border-zinc-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#00FF66] drop-shadow-[0_0_4px_rgba(0,255,102,0.8)]" /> Topics & Tops to Cover:
                          </h4>
                        </div>
                        <p className="text-xs md:text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                          {guest.topics}
                        </p>
                      </div>
                    )}

                    {/* Comments & Promotion Notes */}
                    {guest.comments && (
                      <div className="p-3.5 rounded-xl bg-black border border-zinc-800 space-y-1">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-zinc-400" /> Guest Comments & Promos:
                        </h4>
                        <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                          {guest.comments}
                        </p>
                      </div>
                    )}

                    {/* Photos & Headshots Gallery */}
                    {photos.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#00FF66]" /> Photos & Headshots ({photos.length}):
                        </h4>
                        <div className="flex flex-wrap gap-2.5">
                          {photos.map((p, idx) => (
                            <div key={idx} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-zinc-700 hover:border-[#00FF66] bg-black">
                              <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPhoto(p.url)}
                                  className="p-1 rounded bg-zinc-800 text-white hover:bg-zinc-700"
                                  title="View Photo"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={p.url}
                                  download={p.name || `headshot-${guest.name}.jpg`}
                                  className="p-1 rounded bg-[#00FF66] hover:bg-[#33ff85] text-black font-bold"
                                  title="Download Photo"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Socials / Website */}
                    {guest.socials && (
                      <div className="text-xs text-zinc-400 flex items-center gap-1.5 pt-1">
                        <Share2 className="w-3.5 h-3.5 text-zinc-500" />
                        <strong className="text-zinc-300">Socials:</strong>
                        <span>{guest.socials}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Footer Actions */}
                  <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-2 mt-4">
                    <span className="text-[10px] text-zinc-600 font-mono">
                      Received: {new Date(guest.created_at || Date.now()).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyGuestInvite(guest)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#00FF66] hover:bg-[#33ff85] text-black text-[11px] font-black flex items-center gap-1"
                      >
                        {copiedInviteId === guest.id ? <Check className="w-3 h-3" /> : <LinkIcon className="w-3 h-3" />}
                        <span>{copiedInviteId === guest.id ? 'Copied invite' : 'Copy their login link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyGuestBrief(guest)}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-[#00FF66] text-[11px] font-bold flex items-center gap-1 border border-zinc-800 hover:border-[#00FF66]/40"
                      >
                        {copiedId === guest.id ? <Check className="w-3 h-3 text-[#00FF66]" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === guest.id ? "Copied Brief!" : "Copy Brief"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(guest)}
                        className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-[#00FF66] border border-zinc-800"
                        title="Edit Guest"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${guest.name}?`)) {
                            deleteMutation.mutate(guest.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 border border-zinc-800"
                        title="Delete Guest"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Add / Edit Guest Modal */}
      {(isAddingGuest || editingGuest) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="min-h-full flex items-start justify-center p-4 pt-20 pb-10">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="w-5 h-5 text-[#00FF66] drop-shadow-[0_0_8px_rgba(0,255,102,0.6)]" />
                {editingGuest ? 'Edit Guest Details' : 'Add New Podcast Guest'}
              </h3>
              <button
                onClick={() => {
                  setIsAddingGuest(false);
                  setEditingGuest(null);
                }}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Tucker Carlson"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="guest username"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Password {editingGuest ? '(leave blank to keep)' : '*'}
                  </label>
                  <input
                    type="text"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingGuest ? 'Leave blank to keep current password' : 'guest password'}
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Title / Affiliation
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Host @ TCN"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                    Name Pronunciation (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.pronunciation}
                    onChange={(e) => setFormData({ ...formData, pronunciation: e.target.value })}
                    placeholder="e.g. TUK-er KARL-sun"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                  Topics to Discuss / Tops
                </label>
                <textarea
                  rows={3}
                  value={formData.topics}
                  onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
                  placeholder="Talking points, lesson takeaways, questions for the interview..."
                  className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                  Comments, Links, or Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  placeholder="Special promos, book releases, website links, or topics to avoid..."
                  className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#00FF66]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                  Google Meet Link
                </label>
                <input
                  type="url"
                  value={formData.meet_link}
                  onChange={(e) => setFormData({ ...formData, meet_link: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00FF66] font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 mb-1">
                  Social Handles & Website
                </label>
                <input
                  type="text"
                  value={formData.socials}
                  onChange={(e) => setFormData({ ...formData, socials: e.target.value })}
                  placeholder="@handle on X, website.com"
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingGuest(false);
                    setEditingGuest(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-[#00FF66] hover:bg-[#33ff85] text-black text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(0,255,102,0.4)]"
                >
                  {editingGuest ? 'Save Changes' : 'Create Guest'}
                </button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}

      {/* Full Photo Modal */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-3xl max-h-[85vh] rounded-2xl overflow-hidden border border-zinc-700 bg-black shadow-2xl">
            <img src={selectedPhoto} alt="Full Headshot" className="w-full h-full object-contain max-h-[80vh]" />
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/80 text-white hover:bg-[#00FF66] hover:text-black transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}