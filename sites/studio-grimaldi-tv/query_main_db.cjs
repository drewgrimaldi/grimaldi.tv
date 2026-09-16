const { createClient } = require('@supabase/supabase-js');

const url = 'https://qfldfzjqufynrpnjsgex.supabase.co';
const key = 'sb_publishable_c-tljO1Nskf685RK4nWiJg_bbj06fuh';

async function run() {
  const supabase = createClient(url, key);
  
  const tables = ['episodes', 'posts', 'clips'];
  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(5);
      console.log(`Table ${table}: error =`, error?.message, 'count =', data ? data.length : null);
      if (data && data.length > 0) {
        console.log('Sample:', data);
      }
    } catch (e) {
      console.log(`Table ${table} failed:`, e.message);
    }
  }
}

run();
