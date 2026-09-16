import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Edit2, Trash2, Eye, Loader2, X, Zap, Link } from 'lucide-react';
import ReactQuill from 'react-quill';

const STATUS_STYLES = {
  draft: 'text-zinc-400 bg-zinc-900 border-zinc-800',
  published: 'text-[#00FF66] bg-[#00FF66]/15 border-[#00FF66]/40 shadow-[0_0_10px_rgba(0,255,102,0.2)]',
};

const EMPTY_FORM = { title: '', slug: '', excerpt: '', body: '', thumbnail_url: '', category: '', status: 'draft' };

export default function Blog() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [aiUrl, setAiUrl] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState('');

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['blogposts'],
    queryFn: () => base44.entities.BlogPost.list('-created_date', 50),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BlogPost.delete(id),
    onSuccess: () => qc.invalidateQueries(['blogposts']),
  });

  const openNew = () => { setForm(EMPTY_FORM); setEditing('new'); };
  const openEdit = (post) => { setForm({ ...post }); setEditing(post); };
  const closeEditor = () => { setEditing(null); setForm(EMPTY_FORM); };

  const generateSlug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleTitleChange = (val) => {
    setForm(p => ({ ...p, title: val, slug: p.slug || generateSlug(val) }));
  };

  const handleAISummarize = async () => {
    if (!aiUrl.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const result = await base44.functions.invoke('summarizeArticle', { url: aiUrl.trim() });
      const { title, excerpt, body, category } = result.data;
      setForm(p => ({
        ...p,
        title,
        slug: p.slug || generateSlug(title),
        excerpt,
        body,
        category,
      }));
      setAiUrl('');
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!form.title) {
      setImageError('Add a title first — the image generator needs something to go on.');
      return;
    }
    setImageLoading(true);
    setImageError('');
    try {
      const result = await base44.functions.invoke('generateBlogImage', {
        title: form.title,
        excerpt: form.excerpt,
      });
      setForm(p => ({ ...p, thumbnail_url: result.data.image_url }));
    } catch (err) {
      setImageError(err.message);
    } finally {
      setImageLoading(false);
    }
  };

  const handleSave = async (status) => {
    setSaving(true);
    const data = { ...form, status };
    if (status === 'published' && !data.published_date) {
      data.published_date = new Date().toISOString();
    }
    if (editing === 'new') {
      await base44.entities.BlogPost.create(data);
    } else {
      await base44.entities.BlogPost.update(editing.id, data);
    }
    qc.invalidateQueries(['blogposts']);
    setSaving(false);
    closeEditor();
  };

  if (editing) {
    return (
      <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
        <div className="border-b border-zinc-800 sticky top-14 z-20 bg-black/95 backdrop-blur-xl">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={closeEditor} className="text-zinc-400 hover:text-white transition shrink-0">
                <X className="w-5 h-5" />
              </button>
              <p className="text-zinc-300 text-sm truncate font-semibold">{form.title || 'Untitled Post'}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleSave('draft')}
                disabled={saving || !form.title}
                className="px-4 py-2 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold transition disabled:opacity-40"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save Draft'}
              </button>
              <button
                onClick={() => handleSave('published')}
                disabled={saving || !form.title}
                className="px-5 py-2 rounded-xl bg-[#00FF66] hover:bg-[#33ff85] text-black text-xs font-black uppercase tracking-wider transition disabled:opacity-40 flex items-center gap-1.5 shadow-[0_0_20px_rgba(0,255,102,0.4)]"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Eye className="w-3.5 h-3.5" /> Publish</>}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-8 space-y-5">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-[#00FF66] drop-shadow-[0_0_6px_rgba(0,255,102,0.6)]" />
              <span className="text-[#00FF66] text-xs font-black uppercase tracking-wider">AI Article Summarizer</span>
            </div>
            {aiError && <p className="text-red-400 text-xs mb-2">{aiError}</p>}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2 bg-black border border-zinc-800 rounded-xl px-3 py-2">
                <Link className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <input
                  value={aiUrl}
                  onChange={e => setAiUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAISummarize()}
                  placeholder="Paste any article URL to auto-generate a blog post..."
                  className="flex-1 bg-transparent text-white text-sm placeholder:text-zinc-600 focus:outline-none"
                />
              </div>
              <button
                onClick={handleAISummarize}
                disabled={aiLoading || !aiUrl.trim()}
                className="flex items-center justify-center gap-2 bg-[#00FF66] hover:bg-[#33ff85] disabled:opacity-40 text-black font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition shadow-[0_0_15px_rgba(0,255,102,0.3)] shrink-0"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                {aiLoading ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>

          <input
            value={form.title}
            onChange={e => handleTitleChange(e.target.value)}
            placeholder="Post title..."
            className="w-full bg-transparent text-white text-4xl font-black placeholder:text-zinc-700 focus:outline-none border-b border-zinc-800 pb-4"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { key: 'slug', placeholder: 'URL slug' },
              { key: 'category', placeholder: 'Category' },
              { key: 'excerpt', placeholder: 'Short excerpt' },
            ].map(({ key, placeholder }) => (
              <input
                key={key}
                value={form[key] || ''}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                placeholder={placeholder}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-[#00FF66] transition"
              />
            ))}
            <button
              onClick={handleGenerateImage}
              disabled={imageLoading || !form.title}
              className="flex items-center justify-center gap-1.5 bg-zinc-950 border border-zinc-800 hover:border-[#00FF66]/50 disabled:opacity-40 text-[#00FF66] text-xs font-black uppercase tracking-wider rounded-xl px-3 py-2 transition"
            >
              {imageLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
              {imageLoading ? 'Generating...' : 'AI Cover Image'}
            </button>
          </div>

          {imageError && <p className="text-red-400 text-xs">{imageError}</p>}

          <div className="flex items-center gap-3">
            <input
              value={form.thumbnail_url || ''}
              onChange={e => setForm(p => ({ ...p, thumbnail_url: e.target.value }))}
              placeholder="Thumbnail URL (or generate one above)"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-[#00FF66] transition"
            />
            {form.thumbnail_url && (
              <img src={form.thumbnail_url} alt="Cover preview" className="w-16 h-16 rounded-xl object-cover border border-zinc-700 shrink-0" />
            )}
          </div>

          <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 p-2">
            <ReactQuill
              value={form.body || ''}
              onChange={val => setForm(p => ({ ...p, body: val }))}
              theme="snow"
              placeholder="Write your post..."
              style={{ minHeight: '480px', color: 'white' }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
      <div className="border-b border-zinc-800 bg-gradient-to-r from-[#00FF66]/10 via-black to-transparent">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <FileText className="w-4 h-4 text-[#00FF66] drop-shadow-[0_0_6px_rgba(0,255,102,0.8)]" />
              <p className="text-[#00FF66] text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-[0_0_8px_rgba(0,255,102,0.4)]">Content Management</p>
            </div>
            <div className="flex items-center gap-3.5">
              <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Blog</h1>
            </div>
            <p className="text-zinc-400 text-xs md:text-sm mt-1">{posts.filter(p => p.status === 'published').length} published · {posts.filter(p => p.status === 'draft').length} drafts</p>
          </div>
          <button onClick={openNew} className="flex items-center gap-2 bg-[#00FF66] hover:bg-[#33ff85] text-black font-black text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition shadow-[0_0_20px_rgba(0,255,102,0.4)] hover:shadow-[0_0_30px_rgba(0,255,102,0.6)]">
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#00FF66]/20 border-t-[#00FF66] rounded-full animate-spin mx-auto"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-zinc-600">No posts yet. Create your first one!</div>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <div key={post.id} className="flex items-center gap-4 bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-4 group hover:border-[#00FF66]/50 transition-all shadow-lg hover:shadow-[0_0_20px_rgba(0,255,102,0.1)]">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-1">
                    <p className="text-white font-bold text-base truncate group-hover:text-[#00FF66] transition-colors">{post.title}</p>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border shrink-0 ${STATUS_STYLES[post.status]}`}>
                      {post.status}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-xs flex items-center gap-3">
                    {post.category && <span className="text-zinc-400 font-semibold">{post.category}</span>}
                    {post.slug && <span className="font-mono text-zinc-500">/{post.slug}</span>}
                    <span>{new Date(post.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition shrink-0">
                  <button onClick={() => openEdit(post)} className="p-2 rounded-xl text-zinc-400 hover:text-[#00FF66] hover:bg-black border border-zinc-800 transition">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteMutation.mutate(post.id)} className="p-2 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-black border border-zinc-800 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
