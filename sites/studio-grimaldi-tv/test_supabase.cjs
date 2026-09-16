const { createClient } = require('@supabase/supabase-js');

const url = 'https://aothechsdfvjrxvrbrhm.supabase.co';

const keys = {
  envKey: 'sb_publishable_Ej-Ba1GUrVGy8b0THGXCnQ_OMiBzBQh',
  jwtKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY'
};

async function testKey(name, key) {
  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from('podcast_notes')
      .select('*')
      .limit(5);

    if (error) {
      console.log(`[-] Key "${name}" failed with error:`, error.message);
    } else {
      console.log(`[+] Key "${name}" succeeded! Found ${data.length} notes.`);
    }
  } catch (e) {
    console.log(`[-] Key "${name}" threw exception:`, e.message);
  }
}

async function run() {
  await testKey('envKey', keys.envKey);
  await testKey('jwtKey', keys.jwtKey);
}

run();
