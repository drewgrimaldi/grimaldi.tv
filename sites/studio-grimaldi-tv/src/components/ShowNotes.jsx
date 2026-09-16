import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Check, Calendar, ChevronDown, ChevronRight, GripVertical, ChevronUp, ExternalLink, StickyNote, X, Save, Loader2, MoveRight, Folder, Pencil } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
// Touch drag is supported natively by @hello-pangea/dnd

const EMPTY_FORM = { folder: '', notes: '', links: '', tags: '' };

export default function ShowNotes() {
  const qc = useQueryClient();
  const [expandedFolders, setExpandedFolders] = useState({});
  const [noteOrder, setNoteOrder] = useState({});
  const [folderOrder, setFolderOrder] = useState(() => {
    try { return JSON.parse(localStorage.getItem('showNotes_folderOrder') || '[]'); } catch { return []; }
  });
  const [checkedNotes, setCheckedNotes] = useState({});
  const [newFolderName, setNewFolderName] = useState('');
  const [addingToFolder, setAddingToFolder] = useState(null);
  const [newForm, setNewForm] = useState(EMPTY_FORM);
  const [editingNote, setEditingNote] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [selectedTag, setSelectedTag] = useState(null);
  const [localFolders, setLocalFolders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('showNotes_localFolders') || '[]'); } catch { return []; }
  });
  const [movingNote, setMovingNote] = useState(null);
  const [renamingFolder, setRenamingFolder] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    localStorage.setItem('showNotes_folderOrder', JSON.stringify(folderOrder));
  }, [folderOrder]);

  useEffect(() => {
    localStorage.setItem('showNotes_localFolders', JSON.stringify(localFolders));
  }, [localFolders]);

  const { data: notes = [] } = useQuery({
    queryKey: ['podcast-notes'],
    queryFn: () => base44.entities.PodcastNote.list('-created_date', 500),
  });

  const didMergeRef = useRef(false);
  useEffect(() => {
    if (notes.length === 0 || didMergeRef.current) return;
    didMergeRef.current = true;
    const fromNotes = Array.from(new Set(notes.map(n => n.folder || n.show_date || '(No Date)')));
    setFolderOrder(prev => {
      const newFolders = fromNotes.filter(f => !prev.includes(f));
      if (newFolders.length === 0) return prev;
      const sorted = newFolders.sort((a, b) => {
        const da = new Date(a), db = new Date(b);
        if (!isNaN(da) && !isNaN(db)) return db - da;
        return b.localeCompare(a);
      });
      return [...prev, ...sorted];
    });
  }, [notes]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PodcastNote.create(data),
    onSuccess: () => { qc.invalidateQueries(['podcast-notes']); setAddingToFolder(null); setNewForm(EMPTY_FORM); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PodcastNote.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['podcast-notes']); setEditingNote(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PodcastNote.delete(id),
    onSuccess: () => qc.invalidateQueries(['podcast-notes']),
  });

  const getNoteFolder = (note) => note.folder || note.show_date || '(No Date)';
  const getNoteText = (note) => note.notes || note.text || '';
  const getNoteLinks = (note) => note.links || '';
  const getNoteTags = (note) => note.tags || '';

  const grouped = notes.reduce((acc, note) => {
    const folder = getNoteFolder(note);
    if (!acc[folder]) acc[folder] = [];
    acc[folder].push(note);
    return acc;
  }, {});

  const allFolderNames = Array.from(new Set([...localFolders, ...Object.keys(grouped)]));

  const parseFolder = (f) => { const d = new Date(f); return isNaN(d) ? null : d; };

  const sortedFolders = (() => {
    const ordered = folderOrder.filter(f => allFolderNames.includes(f));
    const unordered = allFolderNames
      .filter(f => !folderOrder.includes(f))
      .sort((a, b) => {
        const da = parseFolder(a), db = parseFolder(b);
        if (da && db) return db - da;
        return b.localeCompare(a);
      });
    return [...ordered, ...unordered];
  })();

  const getOrderedNotes = (folder) => {
    const folderNotes = grouped[folder] || [];
    const order = noteOrder[folder] || [];
    const ids = folderNotes.map(n => n.id);
    return [
      ...order.filter(id => ids.includes(id)).map(id => folderNotes.find(n => n.id === id)),
      ...folderNotes.filter(n => !order.includes(n.id)),
    ].filter(Boolean);
  };

  const toggleExpand = (folder) => {
    setExpandedFolders(prev => ({ ...prev, [folder]: !prev[folder] }));
  };

  const handleAddFolder = () => {
    const name = newFolderName.trim();
    if (!name) return;
    setLocalFolders(prev => prev.includes(name) ? prev : [...prev, name]);
    setExpandedFolders(prev => ({ ...prev, [name]: true }));
    setNewFolderName('');
  };

  const handleDeleteFolder = async (folder) => {
    const folderNotes = grouped[folder] || [];
    await Promise.all(folderNotes.map(n => base44.entities.PodcastNote.delete(n.id)));
    setLocalFolders(prev => prev.filter(f => f !== folder));
    setFolderOrder(prev => prev.filter(f => f !== folder));
    qc.invalidateQueries(['podcast-notes']);
  };

  const handleRenameFolder = async (oldName, newName) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) { setRenamingFolder(null); return; }
    const folderNotes = grouped[oldName] || [];
    await Promise.all(folderNotes.map(n => base44.entities.PodcastNote.update(n.id, { ...n, folder: trimmed })));
    setLocalFolders(prev => prev.map(f => f === oldName ? trimmed : f));
    setFolderOrder(prev => prev.map(f => f === oldName ? trimmed : f));
    setRenamingFolder(null);
    qc.invalidateQueries(['podcast-notes']);
  };

  const handleMoveNote = (note, targetFolder) => {
    setMovingNote(null);
    updateMutation.mutate({ id: note.id, data: { ...note, folder: targetFolder } });
  };

  const handleMoveUpDown = (folder, noteId, direction) => {
    const ids = getOrderedNotes(folder).map(n => n.id);
    const idx = ids.indexOf(noteId);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= ids.length) return;
    const newOrder = [...ids];
    newOrder.splice(idx, 1);
    newOrder.splice(newIdx, 0, noteId);
    setNoteOrder(prev => ({ ...prev, [folder]: newOrder }));
  };

  const handleMoveFolderUpDown = (folder, direction) => {
    const list = [...sortedFolders];
    const idx = list.indexOf(folder);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= list.length) return;
    list.splice(idx, 1);
    list.splice(newIdx, 0, folder);
    setFolderOrder(list);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const { type, source, destination, draggableId } = result;

    if (type === 'FOLDER') {
      const newOrder = [...sortedFolders];
      const [removed] = newOrder.splice(source.index, 1);
      newOrder.splice(destination.index, 0, removed);
      setFolderOrder(newOrder);
      return;
    }

    if (type === 'NOTE') {
      const sourceFolder = source.droppableId.replace('notes-', '');
      const destFolder = destination.droppableId.replace('notes-', '');
      const noteId = draggableId.replace('note-', '');

      if (sourceFolder === destFolder) {
        const ids = getOrderedNotes(sourceFolder).map(n => n.id);
        ids.splice(source.index, 1);
        ids.splice(destination.index, 0, noteId);
        setNoteOrder(prev => ({ ...prev, [sourceFolder]: ids }));
      } else {
        const note = notes.find(n => n.id === noteId);
        if (note) {
          updateMutation.mutate({ id: noteId, data: { ...note, folder: destFolder } });
        }
      }
    }
  };

  const parseLinks = (linksStr) =>
    (linksStr || '').split(/[\n,]+/).map(l => l.trim()).filter(Boolean);

  const parseXStatusId = (url) => {
    const m = String(url || '').match(/(?:x\.com|twitter\.com)\/(?:i\/(?:web\/)?status|[^/\s]+\/status)\/(\d+)/i);
    return m ? m[1] : null;
  };

  useEffect(() => {
    const hasX = notes.some(n => parseLinks(getNoteLinks(n)).some(l => parseXStatusId(l)));
    if (!hasX) return;
    const load = () => {
      if (window.twttr?.widgets?.load) window.twttr.widgets.load();
    };
    if (window.twttr?.widgets) {
      load();
      return;
    }
    if (document.getElementById('x-widgets-js')) return;
    const s = document.createElement('script');
    s.id = 'x-widgets-js';
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true;
    s.onload = load;
    document.body.appendChild(s);
  }, [notes]);

  const allTags = Array.from(new Set(
    notes.flatMap(n => getNoteTags(n).split(',').map(t => t.trim()).filter(Boolean))
  )).sort();

  return (
    <div className="space-y-3">
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <span className="text-[#00FF66] text-[9px] uppercase tracking-widest font-black shrink-0">Filter:</span>
          {allTags.map(tag => (
            <button key={tag} onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`text-[10px] font-semibold px-2.5 py-1 rounded-md border transition ${
                selectedTag === tag
                  ? 'bg-[#00FF66]/30 text-[#00FF66] border-[#00FF66]/60'
                  : 'bg-[#00FF66]/10 text-[#00FF66] border-[#00FF66]/25 hover:bg-[#00FF66]/20'
              }`}>
              {tag}
            </button>
          ))}
          {selectedTag && (
            <button onClick={() => setSelectedTag(null)} className="text-[10px] text-[#00FF66]/70 hover:text-[#00FF66] transition flex items-center gap-1">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      )}

      <div className="bg-[#06090f] border border-white/[0.06] rounded-xl px-5 py-4 flex items-center gap-3">
        <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
        <input
          value={newFolderName}
          onChange={e => setNewFolderName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAddFolder()}
          placeholder="Show date or name (e.g. 3/28/2026)"
          className="bg-transparent text-white text-sm placeholder-slate-700 focus:outline-none flex-1"
        />
        <button
          onClick={handleAddFolder}
          disabled={!newFolderName.trim()}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-lg transition"
        >
          <Plus className="w-3 h-3" /> Add Show
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd} enableDefaultSensors={true}>
        <Droppable droppableId="folders" type="FOLDER">
          {(folderProvided) => (
            <div
              ref={folderProvided.innerRef}
              {...folderProvided.droppableProps}
              className="space-y-2"
            >
              {sortedFolders.map((folder, folderIdx) => {
                const isOpen = expandedFolders[folder] ?? true;
                let orderedNotes = getOrderedNotes(folder);
                if (selectedTag) {
                  orderedNotes = orderedNotes.filter(n =>
                    getNoteTags(n).split(',').map(t => t.trim()).includes(selectedTag)
                  );
                }
                if (selectedTag && orderedNotes.length === 0) return null;
                const isAddingHere = addingToFolder === folder;

                return (
                  <Draggable key={folder} draggableId={`folder-${folder}`} index={folderIdx} type="FOLDER">
                    {(folderDrag, folderSnap) => (
                      <div
                        ref={folderDrag.innerRef}
                        {...folderDrag.draggableProps}
                        className={`bg-[#06090f] border rounded-xl overflow-hidden transition ${
                          folderSnap.isDragging ? 'border-blue-500/40 shadow-2xl shadow-blue-500/5' : 'border-white/[0.06]'
                        }`}
                      >
                        <div className="flex items-center gap-2 px-4 py-4 hover:bg-white/[0.02] transition group">
                          <div
                            {...folderDrag.dragHandleProps}
                            className="flex items-center justify-center text-slate-400 shrink-0 w-8 h-8 rounded-lg hover:bg-white/5 cursor-grab active:cursor-grabbing"
                            style={{touchAction: 'none'}}
                          >
                            <GripVertical className="w-5 h-5" />
                          </div>

                          <div className="flex flex-col gap-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition shrink-0">
                            <button onClick={() => handleMoveFolderUpDown(folder, -1)} disabled={folderIdx === 0} className="text-slate-700 hover:text-white disabled:opacity-20 transition p-0.5">
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button onClick={() => handleMoveFolderUpDown(folder, 1)} disabled={folderIdx === sortedFolders.length - 1} className="text-slate-700 hover:text-white disabled:opacity-20 transition p-0.5">
                              <ChevronDown className="w-3 h-3" />
                            </button>
                          </div>

                          {renamingFolder === folder ? (
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
                              <input
                                autoFocus
                                value={renameValue}
                                onChange={e => setRenameValue(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') handleRenameFolder(folder, renameValue);
                                  if (e.key === 'Escape') setRenamingFolder(null);
                                }}
                                className="flex-1 bg-[#0d1320] border border-blue-500/40 rounded-lg px-2 py-1 text-white text-sm focus:outline-none"
                              />
                              <button onClick={() => handleRenameFolder(folder, renameValue)} className="text-blue-400 hover:text-blue-300 transition shrink-0">
                                <Save className="w-4 h-4" />
                              </button>
                              <button onClick={() => setRenamingFolder(null)} className="text-slate-600 hover:text-white transition shrink-0">
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => toggleExpand(folder)} className="flex items-center gap-3 flex-1 text-left">
                              <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
                              <p className="text-white font-black text-sm flex-1">{folder}</p>
                              <span className="text-slate-700 text-[10px] font-semibold shrink-0">
                                {orderedNotes.length} item{orderedNotes.length !== 1 ? 's' : ''}
                              </span>

                              {isOpen
                                ? <ChevronDown className="w-4 h-4 text-slate-600 shrink-0" />
                                : <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                              }
                            </button>
                          )}

                          <button
                            onClick={() => { setRenamingFolder(folder); setRenameValue(folder); }}
                            className="p-1.5 text-slate-600 hover:text-blue-400 transition shrink-0"
                            title="Rename show"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setAddingToFolder(isAddingHere ? null : folder);
                              setNewForm({ ...EMPTY_FORM, folder });
                              setExpandedFolders(p => ({ ...p, [folder]: true }));
                            }}
                            className="text-[#00ff41]/50 hover:text-[#00ff41] transition shrink-0"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete show "${folder}" and all its notes?`)) {
                                handleDeleteFolder(folder);
                              }
                            }}
                            className="p-1.5 text-slate-700 hover:text-red-400 transition shrink-0"
                            title="Delete show"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {isOpen && (
                          <div className="border-t border-white/[0.04]">
                            {isAddingHere && (
                              <div className="px-5 py-4 border-b border-white/[0.04] bg-[#060b14] space-y-2">
                                <textarea
                                  autoFocus
                                  value={newForm.notes}
                                  onChange={e => setNewForm(p => ({ ...p, notes: e.target.value }))}
                                  placeholder="Talking point / note..."
                                  rows={2}
                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm placeholder-slate-700 focus:outline-none focus:border-[#00ff41]/30 transition resize-none"
                                />
                                <input
                                  value={newForm.links}
                                  onChange={e => setNewForm(p => ({ ...p, links: e.target.value }))}
                                  placeholder="Link (https://...)"
                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm placeholder-slate-700 focus:outline-none focus:border-[#00ff41]/30 transition font-mono"
                                />
                                <input
                                  value={newForm.tags}
                                  onChange={e => setNewForm(p => ({ ...p, tags: e.target.value }))}
                                  placeholder="Tags (comma-separated)"
                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm placeholder-slate-700 focus:outline-none focus:border-[#00ff41]/30 transition"
                                />
                                <div className="flex gap-2">
                                  <button onClick={() => setAddingToFolder(null)} className="px-3 py-1.5 rounded-lg border border-white/[0.08] text-slate-500 hover:text-white text-xs font-semibold transition">
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => createMutation.mutate(newForm)}
                                    disabled={createMutation.isPending || !newForm.notes}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00ff41] hover:bg-[#00cc33] disabled:opacity-30 text-black text-xs font-black uppercase tracking-wider transition"
                                  >
                                    {createMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                                  </button>
                                </div>
                              </div>
                            )}

                            <Droppable droppableId={`notes-${folder}`} type="NOTE">
                              {(notesProvided, notesSnapshot) => (
                                <div
                                  ref={notesProvided.innerRef}
                                  {...notesProvided.droppableProps}
                                  className={`divide-y divide-white/[0.03] min-h-[4px] transition-colors ${notesSnapshot.isDraggingOver ? 'bg-blue-500/5' : ''}`}
                                >
                                  {orderedNotes.map((note, idx) => {
                                    const text = getNoteText(note);
                                    const links = parseLinks(getNoteLinks(note));
                                    const tags = getNoteTags(note).split(',').map(t => t.trim()).filter(Boolean);
                                    const isChecked = checkedNotes[note.id] || false;
                                    const isEditing = editingNote === note.id;

                                    return (
                                      <Draggable key={note.id} draggableId={`note-${note.id}`} index={idx} type="NOTE">
                                        {(drag, dragSnap) => (
                                          <div
                                            ref={drag.innerRef}
                                            {...drag.draggableProps}
                                            className={`px-5 py-3.5 group ${dragSnap.isDragging ? 'bg-[#0d1320] rounded-xl shadow-2xl' : ''}`}
                                          >
                                            {isEditing ? (
                                              <div className="space-y-2">
                                                <textarea
                                                  autoFocus
                                                  value={editForm.notes}
                                                  onChange={e => setEditForm(p => ({ ...p, notes: e.target.value }))}
                                                  rows={2}
                                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#00ff41]/30 transition resize-none"
                                                />
                                                <input
                                                  value={editForm.links}
                                                  onChange={e => setEditForm(p => ({ ...p, links: e.target.value }))}
                                                  placeholder="Link (https://...)"
                                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm placeholder-slate-700 focus:outline-none font-mono transition"
                                                />
                                                <input
                                                  value={editForm.tags}
                                                  onChange={e => setEditForm(p => ({ ...p, tags: e.target.value }))}
                                                  placeholder="Tags"
                                                  className="w-full bg-[#0d1320] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-sm placeholder-slate-700 focus:outline-none transition"
                                                />
                                                <div className="flex gap-2">
                                                  <button onClick={() => setEditingNote(null)} className="px-3 py-1.5 rounded-lg border border-white/[0.08] text-slate-500 hover:text-white text-xs font-semibold transition">Cancel</button>
                                                  <button
                                                    onClick={() => updateMutation.mutate({ id: note.id, data: editForm })}
                                                    disabled={updateMutation.isPending}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00ff41] hover:bg-[#00cc33] disabled:opacity-30 text-black text-xs font-black uppercase transition"
                                                  >
                                                    {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                                                  </button>
                                                </div>
                                              </div>
                                            ) : (
                                              <div className={isChecked ? 'opacity-50' : ''}>
                                                <div className="flex items-start gap-2">
                                                  <div {...drag.dragHandleProps} className="flex items-center justify-center text-slate-400 shrink-0 w-8 h-8 rounded-lg hover:bg-white/5 cursor-grab active:cursor-grabbing" style={{touchAction: 'none'}}>
                                                    <GripVertical className="w-5 h-5" />
                                                  </div>
                                                  <button
                                                    onClick={() => setCheckedNotes(p => ({ ...p, [note.id]: !p[note.id] }))}
                                                    className={`mt-0.5 w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition ${isChecked ? 'bg-[#00ff41] border-[#00ff41]' : 'border-slate-600 hover:border-slate-400'}`}
                                                  >
                                                    {isChecked && <Check className="w-2.5 h-2.5 text-black" />}
                                                  </button>
                                                  <div className="flex-1 min-w-0">
                                                    {text && (
                                                      <p className={`text-sm leading-relaxed ${isChecked ? 'line-through text-slate-600' : 'text-slate-200'}`}>{text}</p>
                                                    )}
                                                    {tags.length > 0 && (
                                                      <div className="flex flex-wrap gap-1 mt-1">
                                                        {tags.map((tag, i) => (
                                                          <button key={i} onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                                                            className={`text-[9px] px-1.5 py-0.5 rounded border transition ${selectedTag === tag ? 'bg-[#00FF66]/30 text-[#00FF66] border-[#00FF66]/60' : 'bg-[#00FF66]/15 text-[#00FF66] border-[#00FF66]/25 hover:bg-[#00FF66]/25'}`}>
                                                            {tag}
                                                          </button>
                                                        ))}
                                                      </div>
                                                    )}
                                                    {links.map((link, i) => {
                                                      const xId = parseXStatusId(link);
                                                      if (xId) {
                                                        return (
                                                          <div key={i} className="mt-2 max-w-lg overflow-hidden rounded-xl border border-white/10 bg-black">
                                                            <blockquote className="twitter-tweet" data-media-max-width="550" data-theme="dark">
                                                              <a href={`https://x.com/i/status/${xId}`}>X video</a>
                                                            </blockquote>
                                                          </div>
                                                        );
                                                      }
                                                      return (
                                                        <a key={i} href={link} target="_blank" rel="noopener noreferrer"
                                                          className="flex items-center gap-1 mt-1.5 text-blue-400 hover:text-blue-300 text-xs transition truncate"
                                                        >
                                                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                                          <span className="truncate">{link}</span>
                                                        </a>
                                                      );
                                                    })}
                                                  </div>
                                                  <div className="flex items-center gap-0.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition shrink-0">
                                                   <button onClick={() => handleMoveUpDown(folder, note.id, -1)} className="p-1.5 text-slate-600 hover:text-white transition">
                                                     <ChevronUp className="w-4 h-4" />
                                                   </button>
                                                   <button onClick={() => handleMoveUpDown(folder, note.id, 1)} className="p-1.5 text-slate-600 hover:text-white transition">
                                                     <ChevronDown className="w-4 h-4" />
                                                   </button>
                                                   <div className="relative">
                                                     <button onClick={() => setMovingNote(movingNote === note.id ? null : note.id)} className="p-1.5 text-slate-600 hover:text-blue-400 transition" title="Move to show">
                                                       <MoveRight className="w-4 h-4" />
                                                     </button>
                                                      {movingNote === note.id && (
                                                        <div className="absolute right-0 top-6 z-30 bg-[#0d1320] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden w-44">
                                                          <p className="text-slate-600 text-[9px] uppercase tracking-wider font-black px-3 py-2 border-b border-white/[0.05]">Move to show</p>
                                                          {sortedFolders.filter(f => f !== folder).map(f => (
                                                            <button key={f} onClick={() => handleMoveNote(note, f)} className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-white hover:bg-white/[0.05] transition truncate">
                                                              <Folder className="w-3 h-3 text-blue-500 shrink-0" />
                                                              <span className="truncate">{f}</span>
                                                            </button>
                                                          ))}
                                                        </div>
                                                      )}
                                                    </div>
                                                    <button
                                                      onClick={() => { setEditingNote(note.id); setEditForm({ folder: getNoteFolder(note), notes: getNoteText(note), links: getNoteLinks(note), tags: getNoteTags(note) }); }}
                                                      className="p-1.5 text-slate-600 hover:text-white transition"
                                                    >
                                                      <StickyNote className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => deleteMutation.mutate(note.id)} className="p-1.5 text-slate-600 hover:text-red-400 transition">
                                                      <Trash2 className="w-4 h-4" />
                                                    </button>
                                                  </div>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </Draggable>
                                    );
                                  })}
                                  {notesProvided.placeholder}

                                  {orderedNotes.length === 0 && !isAddingHere && (
                                    <div className="px-5 py-4 text-slate-800 text-xs">No items yet. Click + to add one.</div>
                                  )}
                                </div>
                              )}
                            </Droppable>
                          </div>
                        )}
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {folderProvided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {sortedFolders.length === 0 && (
        <div className="text-center py-16 text-slate-700 text-sm">
          <Calendar className="w-8 h-8 mx-auto mb-3 text-slate-800" />
          No shows yet. Add one above.
        </div>
      )}
    </div>
  );
}
