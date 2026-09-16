import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Maps Base44 PascalCase entity names -> Postgres snake_case table names.
// "Episode" here is the studio app's own episode table (studio_episodes),
// NOT grimaldi.tv's episodes table.
const TABLES = {
  Stream: 'streams',
  StreamChat: 'stream_chats',
  SyncState: 'sync_state',
  Sponsor: 'sponsors',
  Clip: 'clips',
  BlogPost: 'blog_posts',
  PodcastNote: 'podcast_notes',
  Episode: 'studio_episodes',
  FunnyPhoto: 'funny_photos',
  OverlayState: 'overlay_state',
  Guest: 'podcast_guests',
  PodcastGuest: 'podcast_guests',
};

function tableFor(entityName) {
  const t = TABLES[entityName];
  if (!t) throw new Error(`base44Client shim: unknown entity "${entityName}"`);
  return t;
}

// Base44 sort strings look like "-created_date" (desc) or "title" (asc).
function applySort(query, sort) {
  if (!sort) return query.order('created_date', { ascending: false });
  const desc = sort.startsWith('-');
  const col = desc ? sort.slice(1) : sort;
  return query.order(col, { ascending: !desc });
}

function makeEntityClient(entityName) {
  const table = tableFor(entityName);
  return {
    async list(sort, limit) {
      let q = supabase.from(table).select('*');
      q = applySort(q, sort);
      if (limit) q = q.limit(limit);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    async filter(filters = {}, sort, limit) {
      let q = supabase.from(table).select('*');
      for (const [key, value] of Object.entries(filters)) {
        q = Array.isArray(value) ? q.in(key, value) : q.eq(key, value);
      }
      q = applySort(q, sort);
      if (limit) q = q.limit(limit);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    async get(id) {
      const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },
    // NOTE: does NOT chain .select().single() after insert â€” that pattern
    // gets blocked by RLS for anonymous users and hangs. Insert, then do a
    // separate authenticated read if you need the row back.
    async create(payload) {
      const { data, error } = await supabase.from(table).insert(payload).select();
      if (error) throw error;
      return data?.[0];
    },
    async update(id, payload) {
      const { data, error } = await supabase
        .from(table)
        .update({ ...payload, updated_date: new Date().toISOString() })
        .eq('id', id)
        .select();
      if (error) throw error;
      return data?.[0];
    },
    async delete(id) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    },
  };
}

const entities = Object.fromEntries(
  Object.keys(TABLES).map((name) => [name, makeEntityClient(name)])
);

const auth = {
  async me() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    return { ...user, role: profile?.role || 'user' };
  },
  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Replaces base44.integrations.Core.UploadFile â€” uploads to a Supabase
// Storage bucket named "uploads" and returns a public URL.
const integrations = {
  Core: {
    async UploadFile({ file }) {
      const path = `${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('uploads').upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('uploads').getPublicUrl(path);
      return { file_url: data.publicUrl };
    },
  },
};

// Replaces base44.functions.* â€” calls the Cloudflare Pages Functions under
// /functions/api/functions/[name].js (see functions/ directory in this repo).
//
// Supports both calling conventions the original page code used:
//   base44.functions.invoke('fetchGrimaldiPhotos', {})   -> { data: {...} }
//   base44.functions.fetchGrimaldiPhotos({})              -> {...}
async function callFunction(name, body) {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`/api/functions/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
    },
    body: JSON.stringify(body || {}),
  });

  // Read as text first â€” if the server sent back something that isn't JSON
  // (a Cloudflare error page, a 500 with an HTML body, etc.), trying to
  // .json() it immediately throws a cryptic "Unexpected token '<'" parse
  // error that hides whatever the real problem was. Surface the real text
  // instead.
  const rawText = await res.text();
  let json;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw new Error(
      `Function "${name}" returned a non-JSON response (status ${res.status}): ${rawText.slice(0, 300)}`
    );
  }

  if (!res.ok) throw new Error(json.error || `Function "${name}" failed (status ${res.status})`);
  return json;
}

function makeFunctionsProxy() {
  return new Proxy(
    { invoke: (name, body) => callFunction(name, body).then((data) => ({ data })) },
    {
      get(target, name) {
        if (name in target) return target[name];
        return (body) => callFunction(name, body);
      },
    }
  );
}

export const base44 = {
  entities,
  auth,
  integrations,
  functions: makeFunctionsProxy(),
};
