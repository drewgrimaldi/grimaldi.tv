const TOKEN = "cfoat_UeXTZv1hPbl_UpPFp2FMWCMr7cg3EL9fw9pnGBCKtvU.ZRvpuVdkWFSs5yPXVoRqlKqBKZfR2pubhUoBXS20-Ks";
const ACCOUNT_ID = "2c63cf041ed339e91ac730f313a1dc26";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6";

async function fixMlbDns() {
  console.log("=== VERIFYING DNS & PAGES DOMAIN FOR mlb.grimaldi.tv ===");

  // 1. Check existing DNS records for mlb.grimaldi.tv
  const listRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records?name=mlb.grimaldi.tv`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });
  const listData = await listRes.json();
  console.log("Existing DNS Records:", listData.result?.length || 0);

  if (!listData.result || listData.result.length === 0) {
    console.log("Adding CNAME record mlb -> mlb-grimaldi-tv.pages.dev...");
    const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'CNAME',
        name: 'mlb',
        content: 'mlb-grimaldi-tv.pages.dev',
        ttl: 1,
        proxied: true
      })
    });
    const createData = await createRes.json();
    console.log("Create DNS Result:", createData.success ? "✅ DNS CNAME Created!" : JSON.stringify(createData));
  } else {
    console.log("✅ DNS record already active:", listData.result[0].name, "->", listData.result[0].content);
  }

  // 2. Check Pages Custom Domain Status
  const domainRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/mlb-grimaldi-tv/domains/mlb.grimaldi.tv`, {
    headers: { 'Authorization': `Bearer ${TOKEN}` }
  });
  const domainData = await domainRes.json();
  console.log("Pages Domain Binding Status:", domainData.success ? `✅ Bound (${domainData.result.status})` : JSON.stringify(domainData));
}

fixMlbDns();
