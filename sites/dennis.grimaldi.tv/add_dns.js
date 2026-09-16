const TOKEN = "cfoat_o07_L2NIZHGOK-RVw8K3BpynOoKL2JUT4Com3k-K7zg.WqfkLstdOFoOWau-DOWTRjjIqf5NXnxh31pDjS19ntI";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6";

async function addDns() {
  console.log("Checking zones with worker token...");
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'CNAME',
        name: 'dennis',
        content: 'dennis-grimaldi-tv.pages.dev',
        ttl: 1,
        proxied: true
      })
    });
    const data = await res.json();
    console.log("DNS Create API Result:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Create DNS Error:", err);
  }
}

addDns();
