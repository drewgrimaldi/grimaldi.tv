# Pulse (pulse.grimaldi.tv) - Social Media Command Deck

Pulse is a TweetDeck-style social media command deck built for **Grimaldi TV**. It provides a 100% free, multi-column control hub to compose once and publish simultaneously or selectively to:
- **X (Twitter)** via X API v2 (Free Tier: 1,500 posts/mo)
- **Facebook Page(s)** via Meta Graph API
- **Facebook Personal Profile** via Meta Graph User Feed
- **Bluesky** via AT Protocol API
- **Custom Webhooks** (Cloudflare Workers, n8n, Make, Zapier)

---

## 🚀 Features

1. **TweetDeck Multi-Column Workspace**:
   - Customizable, scrollable columns for **Omni-Composer**, **Scheduled Queue**, **Published History**, **Drafts & Templates**, **Deck Analytics**, and **Live Multi-Feed Stream**.
   - Add, close, and reorder columns anytime.
2. **Omni-Composer & Live Previews**:
   - Multi-platform target toggles with select-all.
   - Dynamic real-time character limit countdown rings (X: 280, Bluesky: 300, Facebook: 63,206).
   - Side-by-side pixel-perfect live simulation cards for X, Facebook, and Bluesky.
   - Media attachments (image URLs & file uploads).
   - Hashtag presets and 1-click `#GrimaldiTV` signatures.
   - Post scheduler with background queue processor.
3. **100% Free / Zero-Cost Architecture**:
   - Stores credentials safely in your browser local vault.
   - Includes interactive developer setup wizard with step-by-step instructions.
   - Export & Import JSON backup.

---

## 🛠️ Getting Started

### Local Development:
```bash
npm install
npm run dev
```

### Production Build:
```bash
npm run build
```

### Cloudflare Deployment:
```bash
npx wrangler pages deploy dist --project-name=pulse-grimaldi-tv
```
