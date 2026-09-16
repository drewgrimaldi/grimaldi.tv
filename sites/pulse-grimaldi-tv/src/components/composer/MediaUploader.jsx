import React, { useState } from 'react';
import { Image, Plus, X, Link, Film } from 'lucide-react';

export const MediaUploader = ({ mediaUrls, onChangeMedia }) => {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const handleAddUrl = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onChangeMedia([...mediaUrls, urlInput.trim()]);
      setUrlInput('');
      setShowUrlInput(false);
    }
  };

  const handleRemove = (index) => {
    onChangeMedia(mediaUrls.filter((_, i) => i !== index));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Convert local files to Object URLs for preview and dispatch
    const newUrls = files.map(f => URL.createObjectURL(f));
    onChangeMedia([...mediaUrls, ...newUrls]);
  };

  return (
    <div className="space-y-2">
      {/* Action Buttons Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-deck-card hover:bg-deck-hover border border-deck-border text-xs font-semibold text-gray-300 hover:text-white cursor-pointer transition-colors">
            <Image className="w-3.5 h-3.5 text-pulse-cyan" />
            <span>Upload Image</span>
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-deck-card hover:bg-deck-hover border border-deck-border text-xs font-semibold text-gray-300 hover:text-white transition-colors"
          >
            <Link className="w-3.5 h-3.5 text-pulse-emerald" />
            <span>Image URL</span>
          </button>
        </div>

        {mediaUrls.length > 0 && (
          <span className="text-[11px] text-gray-400 font-mono">
            {mediaUrls.length} attached
          </span>
        )}
      </div>

      {/* URL Input Bar */}
      {showUrlInput && (
        <form onSubmit={handleAddUrl} className="flex gap-2 p-2 bg-deck-card/90 border border-deck-border rounded-xl animate-in fade-in">
          <input
            type="url"
            placeholder="Paste image or video link (https://...)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 bg-black/40 border border-deck-border rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pulse-cyan"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-pulse-cyan text-black font-bold text-xs rounded-lg hover:bg-cyan-400 transition-colors"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(false)}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Media Thumbnails Grid */}
      {mediaUrls && mediaUrls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {mediaUrls.map((url, index) => (
            <div
              key={index}
              className="relative group rounded-xl overflow-hidden border border-deck-border bg-black aspect-video flex items-center justify-center shadow-lg"
            >
              <img
                src={url}
                alt={`Attachment ${index + 1}`}
                className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400';
                }}
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute top-1.5 right-1.5 p-1 bg-black/80 hover:bg-pulse-red text-white rounded-full transition-colors opacity-90 group-hover:opacity-100"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
