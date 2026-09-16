const fs = require('fs');
const path = require('path');

const imgPath = 'C:\\Users\\drewg\\.gemini\\antigravity\\brain\\7aa92859-5e64-412c-8db9-13f221afb3a4\\media__1785285527066.png';
const imgBuffer = fs.readFileSync(imgPath);
const base64Data = imgBuffer.toString('base64');

// High-contrast SVG favicon with bright white border for dark browser tabs
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
  <rect x="0" y="0" width="140" height="140" rx="24" fill="#ffffff" stroke="#2563eb" stroke-width="4"/>
  <g transform="translate(6, 6)">
    <image href="data:image/png;base64,${base64Data}" width="128" height="128"/>
  </g>
</svg>`;

fs.writeFileSync('C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\dennis-grimaldi-tv\\favicon.svg', svgContent);
console.log("High-contrast favicon.svg created successfully!");
