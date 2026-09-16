import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image, Plus, Upload, Loader2, X } from 'lucide-react';

export default function FunnyPhotos() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['grimaldi-photos'],
    queryFn: async () => {
      const res = await base44.functions.invoke('fetchGrimaldiPhotos', {});
      return res.data.photos || [];
    },
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await base44.functions.invoke('publishPhotoToGrimaldi', {
        photo: { title, description, image_url: file_url },
      });
      qc.invalidateQueries(['grimaldi-photos']);
      setTitle('');
      setDescription('');
      setFile(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#00FF66] selection:text-black">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-gradient-to-r from-[#00FF66]/10 via-black to-transparent">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <Image className="w-4 h-4 text-[#00FF66] drop-shadow-[0_0_6px_rgba(0,255,102,0.8)]" />
              <p className="text-[#00FF66] text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-[0_0_8px_rgba(0,255,102,0.4)]">Photo Gallery</p>
            </div>
            <div className="flex items-center gap-3.5">
              <img src="/drew-grimaldi-podcast-logo.jpg" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">Funny Photos</h1>
            </div>
            <p className="text-zinc-400 text-xs md:text-sm mt-1">{photos.length} photos on Grimaldi.tv</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-[#00FF66] hover:bg-[#33ff85] text-black font-black text-xs uppercase tracking-wider px-5 py-3 rounded-xl transition shadow-[0_0_20px_rgba(0,255,102,0.4)] hover:shadow-[0_0_30px_rgba(0,255,102,0.6)]"
          >
            <Plus className="w-4 h-4" /> Upload Photo
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h2 className="text-white font-black text-sm uppercase tracking-wider flex items-center gap-2">
                <Image className="w-4 h-4 text-[#00FF66]" /> Upload to Grimaldi.tv
              </h2>
              <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <label className="block cursor-pointer">
              <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${file ? 'border-[#00FF66] bg-[#00FF66]/5' : 'border-zinc-800 hover:border-[#00FF66]/50 bg-black'}`}>
                {file ? (
                  <div>
                    <p className="text-[#00FF66] font-bold text-sm">{file.name}</p>
                    <p className="text-zinc-500 text-xs mt-1 font-mono">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                    <p className="text-zinc-400 text-sm font-semibold">Click to select a photo</p>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" className="hidden" onChange={e => setFile(e.target.files[0])} />
            </label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Title / caption (optional)"
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#00FF66] transition"
            />
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#00FF66] transition resize-none"
            />
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="w-full bg-[#00FF66] hover:bg-[#33ff85] disabled:opacity-40 text-black font-black text-xs uppercase tracking-wider py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,102,0.4)]"
            >
              {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</> : <><Upload className="w-4 h-4" /> Publish to Grimaldi.tv</>}
            </button>
          </div>
        </div>
      )}

      {/* Gallery */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#00FF66]/20 border-t-[#00FF66] rounded-full animate-spin mx-auto"></div>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-20 text-zinc-600">No photos yet. Upload your first one!</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {photos.map(photo => (
              <div key={photo.id} className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden hover:border-[#00FF66]/50 transition-all shadow-lg hover:shadow-[0_0_20px_rgba(0,255,102,0.15)]">
                <img src={photo.image_url} alt={photo.title || photo.caption || 'Photo'} className="w-full aspect-square object-cover" />
                {(photo.title || photo.caption) && (
                  <div className="px-3 py-2 border-t border-zinc-800 bg-black">
                    <p className="text-white text-xs font-semibold truncate">{photo.title || photo.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
