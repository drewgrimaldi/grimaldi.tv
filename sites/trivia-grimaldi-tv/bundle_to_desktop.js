const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\Users\\drewg\\.gemini\\antigravity\\scratch\\trivia-grimaldi-tv';
const destDir = 'C:\\Users\\drewg\\Desktop\\Ai Project';

const htmlRaw = fs.readFileSync(path.join(srcDir, 'index.html'), 'utf8');
const cssRaw = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8');
const audioJs = fs.readFileSync(path.join(srcDir, 'js', 'audio.js'), 'utf8');
const fireworksJs = fs.readFileSync(path.join(srcDir, 'js', 'fireworks.js'), 'utf8');
const questionsJs = fs.readFileSync(path.join(srcDir, 'js', 'questions.js'), 'utf8');
const gameJs = fs.readFileSync(path.join(srcDir, 'js', 'game.js'), 'utf8');

// Base64 encode the flag logo so it's fully self-contained
const flagImgPath = path.join(srcDir, 'grimaldi-logo-flag.jpg');
let flagDataUri = 'grimaldi-logo-flag.jpg';
if (fs.existsSync(flagImgPath)) {
  const flagBuffer = fs.readFileSync(flagImgPath);
  flagDataUri = 'data:image/jpeg;base64,' + flagBuffer.toString('base64');
}

// Build standalone single-file HTML
let bundledHtml = htmlRaw;

// Replace styles link with inline CSS
bundledHtml = bundledHtml.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + cssRaw + '\n</style>');

// Replace logo src with base64 data URI
bundledHtml = bundledHtml.replace('src="grimaldi-logo-flag.jpg"', 'src="' + flagDataUri + '"');

// Replace external script tags with inline scripts
const scriptsBundle = '<script>\n' +
  audioJs + '\n\n' +
  fireworksJs + '\n\n' +
  questionsJs + '\n\n' +
  gameJs + '\n' +
  '</script>';

bundledHtml = bundledHtml.replace(
  /<script src="js\/audio\.js"><\/script>\s*<script src="js\/fireworks\.js"><\/script>\s*<script src="js\/questions\.js"><\/script>\s*<script src="js\/game\.js"><\/script>/,
  scriptsBundle
);

// Write standalone file directly to Desktop / Ai Project
fs.writeFileSync(path.join(destDir, 'index.html'), bundledHtml, 'utf8');
fs.writeFileSync(path.join(destDir, 'trivia.grimaldi.tv.html'), bundledHtml, 'utf8');
fs.writeFileSync(path.join(destDir, 'trivia.html'), bundledHtml, 'utf8');

// Also copy original source files so both standalone and directory structures work
fs.copyFileSync(flagImgPath, path.join(destDir, 'grimaldi-logo-flag.jpg'));
fs.copyFileSync(path.join(srcDir, 'styles.css'), path.join(destDir, 'styles.css'));

const destJsDir = path.join(destDir, 'js');
if (!fs.existsSync(destJsDir)) fs.mkdirSync(destJsDir, { recursive: true });
fs.copyFileSync(path.join(srcDir, 'js', 'audio.js'), path.join(destJsDir, 'audio.js'));
fs.copyFileSync(path.join(srcDir, 'js', 'fireworks.js'), path.join(destJsDir, 'fireworks.js'));
fs.copyFileSync(path.join(srcDir, 'js', 'questions.js'), path.join(destJsDir, 'questions.js'));
fs.copyFileSync(path.join(srcDir, 'js', 'game.js'), path.join(destJsDir, 'game.js'));

// Also copy to Ai Projects and AIProject directories
const otherDirs = ['C:\\Users\\drewg\\Desktop\\Ai Projects', 'C:\\Users\\drewg\\Desktop\\AIProject'];
otherDirs.forEach(d => {
  if (fs.existsSync(d)) {
    fs.writeFileSync(path.join(d, 'index.html'), bundledHtml, 'utf8');
    fs.writeFileSync(path.join(d, 'trivia.grimaldi.tv.html'), bundledHtml, 'utf8');
    fs.writeFileSync(path.join(d, 'trivia.html'), bundledHtml, 'utf8');
    fs.copyFileSync(flagImgPath, path.join(d, 'grimaldi-logo-flag.jpg'));
  }
});

console.log('Successfully placed the main trivia files into Ai Project on Desktop!');
