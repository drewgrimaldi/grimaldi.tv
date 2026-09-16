// Client-side Scraper for videos.grimaldi.tv
// Direct browser-side scraper fallback if backend API is offline

window.GrimaldiScraper = (() => {
  const YOUTUBE_INSTANCES = [
    'https://api.piped.private.coffee/trending?region=US',
    'https://pipedapi.tokhmi.xyz/trending?region=US',
    'https://api.piped.privacydev.net/trending?region=US'
  ];

  const RUMBLE_CHANNELS = [
    { slug: 'Bongino', name: 'The Dan Bongino Show' },
    { slug: 'TuckerCarlson', name: 'Tucker Carlson Network' },
    { slug: 'CharlieKirk', name: 'The Charlie Kirk Show' },
    { slug: 'StevenCrowder', name: 'Louder with Crowder' },
    { slug: 'Redacted', name: 'Redacted News' },
    { slug: 'ShawnRyanShow', name: 'The Shawn Ryan Show' },
    { slug: 'BennyJohnson', name: 'The Benny Show' },
    { slug: 'DonaldTrump', name: 'Donald J. Trump' },
    { slug: 'PBDPodcast', name: 'PBD Podcast' },
    { slug: 'VivaFrei', name: 'Viva Frei' }
  ];

  async function getYouTube() {
    for (const inst of YOUTUBE_INSTANCES) {
      try {
        const res = await fetch(inst, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) continue;
        const data = await res.json();
        if (!Array.isArray(data)) continue;

        const list = [];
        for (const it of data) {
          const vidId = (it.url || '').match(/v=([a-zA-Z0-9_-]{11})/)?.[1];
          if (!vidId) continue;

          let viewsStr = 'Trending';
          if (typeof it.views === 'number' && it.views > 0) {
            viewsStr = it.views >= 1000000 ? (it.views / 1000000).toFixed(1) + 'M views' : (it.views >= 1000 ? (it.views / 1000).toFixed(1) + 'K views' : it.views + ' views');
          }

          let cat = 'viral';
          const t = (it.title || '').toLowerCase();
          if (t.includes('vs') || t.includes('football') || t.includes('nfl') || t.includes('highlights') || t.includes('ufc') || t.includes('nba')) cat = 'sports';
          else if (t.includes('news') || t.includes('trump') || t.includes('election') || t.includes('court') || t.includes('border')) cat = 'news';

          list.push({
            id: vidId,
            platform: 'youtube',
            title: it.title || 'Trending Video',
            channel: it.uploaderName || 'YouTube Creator',
            views: viewsStr,
            published: it.uploadedDate || 'Today',
            duration: it.duration && it.duration > 0 ? Math.floor(it.duration / 60) + ':' + String(it.duration % 60).padStart(2, '0') : 'LIVE',
            thumbnail: 'https://i.ytimg.com/vi/' + vidId + '/hqdefault.jpg',
            url: 'https://www.youtube.com/watch?v=' + vidId,
            embedUrl: 'https://www.youtube.com/embed/' + vidId + '?autoplay=1',
            category: cat
          });
        }
        if (list.length > 0) return list;
      } catch (_) {}
    }
    return [];
  }

  async function getRumble() {
    const list = [];
    const seen = new Set();
    const fetches = RUMBLE_CHANNELS.map(async (ch) => {
      try {
        const res = await fetch('https://openrss.org/feed/rumble.com/c/' + ch.slug, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) return [];
        const text = await res.text();
        const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)];
        const resArr = [];
        for (const it of items.slice(0, 3)) {
          const block = it[1];
          let title = block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || block.match(/<title>(.*?)<\/title>/)?.[1] || '';
          title = title.replace(/^VIDEO:\s*/i, '').trim();
          const link = block.match(/<link><!\[CDATA\[(.*?)\]\]><\/link>/)?.[1] || block.match(/<link>(.*?)<\/link>/)?.[1] || '';
          const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || '';
          const creator = block.match(/<dc:creator><!\[CDATA\[(.*?)\]\]><\/dc:creator>/)?.[1] || ch.name;
          const imgMatch = block.match(/src="([^"]+)"/) || block.match(/src='([^']+)'/);
          const thumbnail = imgMatch ? imgMatch[1] : '/assets/grimaldi-logo-flag.jpg';
          const slugMatch = link.match(/\/([v0-9a-zA-Z_-]+)\.html/);
          const vidId = slugMatch ? slugMatch[1] : 'rumble-' + Math.random().toString(36).substring(7);

          if (link && title && !seen.has(link)) {
            seen.add(link);
            resArr.push({
              id: vidId,
              platform: 'rumble',
              title,
              channel: creator,
              views: 'Trending on Rumble',
              published: pubDate ? new Date(pubDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent',
              duration: 'HD',
              thumbnail,
              url: link,
              embedUrl: link,
              category: 'news'
            });
          }
        }
        return resArr;
      } catch (_) { return []; }
    });

    const chResults = await Promise.all(fetches);
    for (const arr of chResults) list.push(...arr);
    return list;
  }

  async function getGrimaldi() {
    try {
      const res = await fetch('https://qfldfzjqufynrpnjsgex.supabase.co/rest/v1/episodes?select=*&order=publish_date.desc&limit=4', {
        headers: { apikey: 'sb_publishable_c-tljO1Nskf685RK4nWiJg_bbj06fuh' },
        signal: AbortSignal.timeout(4000)
      });
      if (!res.ok) return [];
      const rows = await res.json();
      return (rows || []).map((ep) => {
        const ytId = (ep.youtube_url || '').match(/(?:v=|\/embed\/|youtu\.be\/)([0-9A-Za-z_-]{11})/)?.[1];
        return {
          id: ytId || 'grimaldi-' + ep.id,
          platform: ep.rumble_url && !ytId ? 'rumble' : 'youtube',
          isGrimaldi: true,
          title: ep.title || 'THE DREW GRIMALDI PODCAST',
          channel: 'THE DREW GRIMALDI PODCAST',
          views: 'GRIMALDI.TV ORIGINAL',
          published: ep.publish_date ? new Date(ep.publish_date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent',
          duration: 'FULL EPISODE',
          thumbnail: ytId ? 'https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg' : '/assets/grimaldi-logo-flag.jpg',
          url: ep.youtube_url || ep.rumble_url || 'https://grimaldi.tv/Episodes',
          embedUrl: ytId ? 'https://www.youtube.com/embed/' + ytId + '?autoplay=1' : (ep.youtube_url || 'https://grimaldi.tv/Episodes'),
          youtube: ep.youtube_url,
          rumble: ep.rumble_url,
          apple: ep.apple_url,
          spotify: ep.spotify_url,
          category: 'shows'
        };
      });
    } catch (_) { return []; }
  }

  async function scrapeAll() {
    const [yt, rb, grim] = await Promise.all([getYouTube(), getRumble(), getGrimaldi()]);
    const merged = [...grim];
    const max = Math.max(yt.length, rb.length);
    for (let i = 0; i < max; i++) {
      if (yt[i]) merged.push(yt[i]);
      if (rb[i]) merged.push(rb[i]);
    }
    return {
      success: true,
      total: merged.length,
      youtubeCount: yt.length,
      rumbleCount: rb.length,
      grimaldiCount: grim.length,
      updatedAt: new Date().toISOString(),
      videos: merged
    };
  }

  return { scrapeAll };
})();
