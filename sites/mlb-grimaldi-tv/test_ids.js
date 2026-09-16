const fs = require('fs');
const path = require('path');

const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const regex = /getElementById\(['"]([^'"]+)['"]\)/g;
let match;
const ids = new Set();

while ((match = regex.exec(appJs)) !== null) {
  ids.add(match[1]);
}

console.log('=== CHECKING ELEMENT IDs IN INDEX.HTML ===');
ids.forEach(id => {
  const found = html.includes(`id="${id}"`) || html.includes(`id='${id}'`);
  console.log(`- ID: "${id}" -> ${found ? '✅ FOUND' : '❌ MISSING IN HTML'}`);
});
