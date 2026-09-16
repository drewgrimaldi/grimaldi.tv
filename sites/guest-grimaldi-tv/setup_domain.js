const TOKEN = "cfoat_5JbWmi6x-XAgtWnMkKEu1cMl4GM20IWW6uswETHe6qc.VbB_6xIT8EVYWGoc401EdoqN1fnkKQYCztAm0fuU24k";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6";
const ACCOUNT_ID = "2c63cf041ed339e91ac730f313a1dc26";

async function setupDomain() {
  console.log("1. Adding custom domain guest.grimaldi.tv to Pages project guest-grimaldi-tv...");
  try {
    const domainRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/guest-grimaldi-tv/domains`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: "guest.grimaldi.tv" })
    });
    const domainData = await domainRes.json();
    console.log("Pages domain response:", JSON.stringify(domainData));
  } catch(e) {
    console.log("Pages domain error:", e.message);
  }

  console.log("\n2. Checking / Adding DNS CNAME record for guest.grimaldi.tv...");
  try {
    const dnsRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records?name=guest.grimaldi.tv`, {
      headers: { "Authorization": `Bearer ${TOKEN}` }
    });
    const dnsData = await dnsRes.json();
    if (dnsData.result && dnsData.result.length > 0) {
      console.log("DNS record already exists:", JSON.stringify(dnsData.result[0]));
    } else {
      const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type: "CNAME",
          name: "guest.grimaldi.tv",
          content: "guest-grimaldi-tv.pages.dev",
          ttl: 1,
          proxied: true
        })
      });
      const createData = await createRes.json();
      console.log("DNS create response:", JSON.stringify(createData));
    }
  } catch(e) {
    console.log("DNS error:", e.message);
  }
}

setupDomain();