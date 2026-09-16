const fs = require('fs');
const path = require('path');

const generatedIconPath = "C:\\Users\\drewg\\.gemini\\antigravity\\brain\\453591ce-4430-4a12-b31c-a3e7b59317f2\\ufc_app_icon_1785372333654.jpg";
const projectDir = __dirname;

console.log("=== PROCESSING PWA ICONS & FAVICONS FOR UFC.GRIMALDI.TV ===");

// 1. Copy generated 3D app icon to project as high-res apple-touch-icon.png & icon-512.png
if (fs.existsSync(generatedIconPath)) {
  fs.copyFileSync(generatedIconPath, path.join(projectDir, 'apple-touch-icon.png'));
  fs.copyFileSync(generatedIconPath, path.join(projectDir, 'icon-512.png'));
  fs.copyFileSync(generatedIconPath, path.join(projectDir, 'icon-192.png'));
  fs.copyFileSync(generatedIconPath, path.join(projectDir, 'favicon-32.png'));
  fs.copyFileSync(generatedIconPath, path.join(projectDir, 'favicon-16.png'));
  console.log("✅ Copied high-res 3D app icon as apple-touch-icon.png, icon-512.png, icon-192.png, favicon-32.png, favicon-16.png");
}

// 2. Generate site.webmanifest for PWA home screen installation on iOS & Android
const manifest = {
  "name": "UFC Grimaldi TV",
  "short_name": "UFC TV",
  "description": "Ultimate Fight News, Schedules & ESPN-style Player vs Player Simulator",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#070709",
  "theme_color": "#e71d36",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/apple-touch-icon.png",
      "sizes": "180x180",
      "type": "image/png"
    }
  ]
};

fs.writeFileSync(path.join(projectDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2));
fs.writeFileSync(path.join(projectDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log("✅ Created site.webmanifest and manifest.json!");
