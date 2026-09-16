const { execSync } = require('child_process');

const TOKEN = "cfoat_UeXTZv1hPbl_UpPFp2FMWCMr7cg3EL9fw9pnGBCKtvU.ZRvpuVdkWFSs5yPXVoRqlKqBKZfR2pubhUoBXS20-Ks";
const ACCOUNT_ID = "2c63cf041ed339e91ac730f313a1dc26";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6"; // grimaldi.tv zone
const PROJECT_NAME = "mlb-grimaldi-tv";
const DOMAIN_NAME = "mlb.grimaldi.tv";
const SUBDOMAIN = "mlb";

async function deploy() {
  console.log(`🚀 === STARTING DEPLOYMENT FOR ${DOMAIN_NAME} ===`);

  // Step 1: Bind Custom Domain mlb.grimaldi.tv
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
    console.log('Domain API Result:', data.success ? '✅ Custom Domain Bound!' : JSON.stringify(data));
  } catch (err) {
    console.error('Error binding domain:', err);
  }

  // Step 2: Add DNS CNAME Record for mlb.grimaldi.tv
  console.log(`\n2. Upserting DNS CNAME record for ${SUBDOMAIN}.grimaldi.tv -> ${PROJECT_NAME}.pages.dev...`);
  try {
    const listRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records?name=${DOMAIN_NAME}`, {
      headers: { 'Authorization': `Bearer ${TOKEN}` }
    });
    const listData = await listRes.json();
    
    if (listData.success && listData.result && listData.result.length > 0) {
      const existingRecord = listData.result[0];
      console.log(`Found existing DNS record ID: ${existingRecord.id}. Updating...`);
      const updateRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records/${existingRecord.id}`, {
        method: 'PUT',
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
      const updateData = await updateRes.json();
      console.log('DNS Update Result:', updateData.success ? '✅ CNAME Record Updated!' : JSON.stringify(updateData));
    } else {
      const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/dns_records`, {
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
      const createData = await createRes.json();
      console.log('DNS Creation Result:', createData.success ? '✅ CNAME Record Created!' : JSON.stringify(createData));
    }
  } catch (err) {
    console.error('Error handling DNS record:', err);
  }

  // Step 3: Deploy static assets and Cloudflare Functions via Wrangler
  console.log(`\n3. Deploying static assets and Cloudflare Functions via Wrangler...`);
  try {
    const cmd = `npx wrangler pages deploy . --project-name ${PROJECT_NAME} --branch main --commit-dirty=true`;
    console.log(`Executing: ${cmd}`);
    const output = execSync(cmd, {
      cwd: __dirname,
      encoding: 'utf8'
    });
    console.log('Deployment Output:\n', output);
    console.log(`\n🎉 SUCCESS! https://${DOMAIN_NAME} has been deployed!`);
  } catch (err) {
    console.error('Wrangler deployment output/error:', err.stdout || err.message);
  }
}

deploy();
