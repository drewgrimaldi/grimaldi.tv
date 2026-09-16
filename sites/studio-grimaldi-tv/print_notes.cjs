const { createClient } = require('@supabase/supabase-js');

const url = 'https://aothechsdfvjrxvrbrhm.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY';

async function run() {
  const supabase = createClient(url, key);
  const { data, error } = await supabase.from('podcast_notes').select('*');
  console.log('Error:', error);
  console.log('Data length:', data ? data.length : null);
  console.log('Data sample:', data);
}

run();
