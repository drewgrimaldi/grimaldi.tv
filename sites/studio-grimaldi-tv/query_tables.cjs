const { createClient } = require('@supabase/supabase-js');

const url = 'https://aothechsdfvjrxvrbrhm.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY';

async function run() {
  const supabase = createClient(url, key);
  
  const { data: blog_posts, error: blog_err } = await supabase.from('blog_posts').select('id, title, slug, published_date, status');
  console.log('Blog posts:', blog_posts);

  // Let's run a raw sql query if possible? supabase doesn't support raw sql query via anon key directly unless there is a rpc, but let's check what other tables might exist by trying to query them.
  // The schema.sql showed: streams, stream_chats, sync_state, sponsors, clips, blog_posts, podcast_notes, studio_episodes, funny_photos, profiles
  const additional_tables = ['podcast_notes', 'funny_photos', 'profiles'];
  for (const table of additional_tables) {
    const { data, error } = await supabase.from(table).select('*');
    console.log(`Table ${table}: error =`, error, 'count =', data ? data.length : null);
  }
}

run();
