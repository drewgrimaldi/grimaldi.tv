const { createClient } = require('@supabase/supabase-js');

const url = 'https://aothechsdfvjrxvrbrhm.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY';

async function run() {
  const supabase = createClient(url, key);
  const { data: posts, error } = await supabase.from('blog_posts').select('*');
  if (error) {
    console.error(error);
    return;
  }
  for (const post of posts) {
    console.log('====================================');
    console.log('ID:', post.id);
    console.log('Title:', post.title);
    console.log('Date:', post.published_date);
    console.log('Excerpt:', post.excerpt);
    console.log('Body:', post.body);
  }
}

run();
