const { createClient } = require("@supabase/supabase-js");
const url = "https://aothechsdfvjrxvrbrhm.supabase.co";
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFvdGhlY2hzZGZ2anJ4dnJicmhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxMTcwOTEsImV4cCI6MjA5ODY5MzA5MX0.6y7plKTaaCWODht6xkf5qr2YN6w2BWEgSYagaePrjTY";

async function testGuests() {
  const supabase = createClient(url, key);
  
  // Insert sample guest
  const { data: inserted, error: insErr } = await supabase.from("podcast_guests").insert({
    name: "Tucker Carlson",
    pronunciation: "TUK-er KARL-sun",
    title: "Host @ TCN",
    topics: "1. Media landscape in 2026\n2. Free speech and AI\n3. What comes next for America",
    comments: "Looking forward to joining Drew on the podcast. Let me know if you need any clips ahead of time.",
    photos: [{
      name: "tucker-headshot.jpg",
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80"
    }],
    socials: "@TuckerCarlson on X",
    meet_link: "https://meet.google.com/abc-defg-hij",
    status: "confirmed"
  }).select();
  
  console.log("Insert result:", { inserted: inserted ? inserted.length : 0, insErr });
  
  const { data: list, error: listErr } = await supabase.from("podcast_guests").select("*");
  console.log("Total guests in DB:", list ? list.length : 0);
  if (list && list.length > 0) {
    console.log("First guest:", list[0].name, "| Title:", list[0].title);
  }
}

testGuests();