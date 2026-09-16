const fs = require('fs');
const path = require('path');

const imgPath = 'C:\\Users\\drewg\\.gemini\\antigravity\\brain\\7aa92859-5e64-412c-8db9-13f221afb3a4\\media__1785285527066.png';
const imgBuffer = fs.readFileSync(imgPath);
const base64Data = imgBuffer.toString('base64');

// High-resolution 1200x630 OpenGraph sharing image SVG for iPhone iMessage & social cards
const ogSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#060a14"/>
      <stop offset="50%" stop-color="#0f1a30"/>
      <stop offset="100%" stop-color="#08152c"/>
    </linearGradient>
    <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#ffffff"/>
    </linearGradient>
  </defs>

  <!-- Deep Midnight Broadcast Studio Background -->
  <rect width="1200" height="630" fill="url(#bgGrad)"/>
  
  <!-- Outer Crimson Border Frame -->
  <rect x="20" y="20" width="1160" height="590" rx="16" fill="none" stroke="#dc2626" stroke-width="4"/>
  <rect x="28" y="28" width="1144" height="574" rx="12" fill="none" stroke="#1e3256" stroke-width="2"/>

  <!-- Centered White Emblem Background Card -->
  <rect x="90" y="115" width="400" height="400" rx="24" fill="#ffffff" stroke="#38bdf8" stroke-width="6"/>
  <image href="data:image/png;base64,${base64Data}" x="100" y="125" width="380" height="380"/>

  <!-- Title & Branding Text Right Side -->
  <text x="530" y="250" font-family="'Outfit', 'Inter', sans-serif" font-size="54" font-weight="900" fill="url(#textGrad)" letter-spacing="1">DENNIS.GRIMALDI.TV</text>
  
  <!-- Crimson Tagline -->
  <text x="530" y="310" font-family="'Outfit', 'Inter', sans-serif" font-size="24" font-weight="900" fill="#dc2626" letter-spacing="2">★ STRAIGHT FACTS. REAL NEWS. NO FILTER. ★</text>
  
  <!-- Categories Line -->
  <text x="530" y="360" font-family="'Outfit', 'Inter', sans-serif" font-size="20" font-weight="800" fill="#94a3b8" letter-spacing="1.5">POLITICS | MSU SPARTANS | DETROIT SPORTS | WORLD NEWS</text>
  
  <!-- Outlets Badge -->
  <rect x="530" y="400" width="580" height="60" rx="8" fill="rgba(37, 99, 235, 0.2)" stroke="rgba(56, 189, 248, 0.4)" stroke-width="2"/>
  <text x="550" y="438" font-family="'Inter', sans-serif" font-size="18" font-weight="700" fill="#ffffff">Mother Jones • The Atlantic • Politico • NPR • AP • BBC • MSNBC • MSU • Detroit</text>
</svg>`;

fs.writeFileSync('C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\images\\og-share.svg', ogSvgContent);

// Copy square PNG to logo.png and og-share.png
fs.copyFileSync(imgPath, 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\images\\logo.png');
fs.copyFileSync(imgPath, 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\images\\og-share.png');
fs.copyFileSync(imgPath, 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\apple-touch-icon.png');
fs.copyFileSync(imgPath, 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\favicon.png');
fs.copyFileSync(imgPath, 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\favicon.ico');

console.log("Created high-resolution OpenGraph sharing assets!");
