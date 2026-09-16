const { execSync } = require('child_process');
const fs = require('fs');

const TOKEN = "cfoat_5JbWmi6x-XAgtWnMkKEu1cMl4GM20IWW6uswETHe6qc.VbB_6xIT8EVYWGoc401EdoqN1fnkKQYCztAm0fuU24k";
const ACCOUNT_ID = "2c63cf041ed339e91ac730f313a1dc26";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6"; // grimaldi.tv zone
const PROJECT_NAME = "ufc-grimaldi-tv";
const DOMAIN_NAME = "ufc.grimaldi.tv";
const SUBDOMAIN = "ufc";

async function run() {
  console.log(`=== DEPLOYING ${DOMAIN_NAME} ===`);

  // Step 1: Bind Custom Domain to Cloudflare Pages Project
  console.log(`\n1. Binding custom domain '${DOMAIN_NAME}' to Pages project '${PROJECT_NAME}'...`);
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: DOMAIN_NAME })
    });
    const data = await res.json();
    console.log('Domain API Result:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error adding custom domain:', err);
  }

  // Step 2: Add CNAME record to grimaldi.tv zone
  console.log(`\n2. Adding CNAME DNS record for ${DOMAIN_NAME} -> ${PROJECT_NAME}.pages.dev...`);
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        type: 'CNAME',
        name: SUBDOMAIN,
        content: `${PROJECT_NAME}.pages.dev`,
        ttl: 1,
        proxied: true
      })
    });
    const data = await res.json();
    console.log('DNS API Result:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error adding DNS record:', err);
  }
}

run();
