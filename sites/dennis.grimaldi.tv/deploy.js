const { execSync } = require('child_process');

const PROJECT_NAME = "dennis-grimaldi-tv";
const DOMAIN_NAME = "dennis.grimaldi.tv";

async function run() {
  console.log(`=== DEPLOYING ${DOMAIN_NAME} ===`);

  console.log(`\nDeploying static assets to Cloudflare Pages via Wrangler...`);
  try {
    const output = execSync(`npx wrangler pages deploy . --project-name=${PROJECT_NAME} --commit-dirty=true`, {
      cwd: __dirname,
      encoding: 'utf-8'
    });
    console.log(output);
  } catch (err) {
    console.error("Wrangler deployment output:", err.stdout || err.message);
  }
}

run();
