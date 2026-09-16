const { execSync } = require('child_process');

const TOKEN = process.env.CLOUDFLARE_API_TOKEN || "";
const ACCOUNT_ID = "2c63cf041ed339e91ac730f313a1dc26";
const ZONE_ID = "b82566fa6281806a560f4ca1e62a4bc6";
const PROJECT_NAME = "tennis-grimaldi-tv";
const DOMAIN_NAME = "tennis.grimaldi.tv";
const SUBDOMAIN = "tennis";

async function cf(path, opts = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...(opts.headers || {})
    }
  });
  return res.json();
}

async function deploy() {
  if (!TOKEN) {
    console.error("Set CLOUDFLARE_API_TOKEN before running deploy_tennis.js");
    process.exit(1);
  }

  console.log(`🚀 === STARTING DEPLOYMENT FOR ${DOMAIN_NAME} ===`);

  console.log(`\n1. Binding custom domain '${DOMAIN_NAME}' to Pages project '${PROJECT_NAME}'...`);
  const domainData = await cf(`/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT_NAME}/domains`, {
    method: "POST",
    body: JSON.stringify({ name: DOMAIN_NAME })
  });
  console.log("Domain API Result:", domainData.success ? "✅ Custom Domain Bound!" : JSON.stringify(domainData));

  console.log(`\n2. Upserting DNS CNAME record for ${SUBDOMAIN}.grimaldi.tv -> ${PROJECT_NAME}.pages.dev...`);
  const listData = await cf(`/zones/${ZONE_ID}/dns_records?name=${DOMAIN_NAME}`);
  const payload = {
    type: "CNAME",
    name: SUBDOMAIN,
    content: `${PROJECT_NAME}.pages.dev`,
    ttl: 1,
    proxied: true
  };

  if (listData.success && listData.result && listData.result.length > 0) {
    const existingRecord = listData.result[0];
    const updateData = await cf(`/zones/${ZONE_ID}/dns_records/${existingRecord.id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    console.log("DNS Update Result:", updateData.success ? "✅ CNAME Record Updated!" : JSON.stringify(updateData));
  } else {
    const createData = await cf(`/zones/${ZONE_ID}/dns_records`, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    console.log("DNS Creation Result:", createData.success ? "✅ CNAME Record Created!" : JSON.stringify(createData));
  }

  console.log(`\n3. Deploying static assets and Cloudflare Functions via Wrangler...`);
  const cmd = `npx wrangler pages deploy . --project-name ${PROJECT_NAME} --branch main --commit-dirty=true`;
  console.log(`Executing: ${cmd}`);
  const output = execSync(cmd, { cwd: __dirname, encoding: "utf8" });
  console.log("Deployment Output:\n", output);
  console.log(`\n🎉 SUCCESS! https://${DOMAIN_NAME} has been deployed!`);
}

deploy().catch((err) => {
  console.error(err);
  process.exit(1);
});
