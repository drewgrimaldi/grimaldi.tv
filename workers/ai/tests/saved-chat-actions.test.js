// Saved chats must keep message actions (thumbs/share/etc): runs under plain
// node, no DOM needed. Asserts the restore path (openConvo) wires every
// restored AI reply through the REAL addMessageActions from ../src/index.js.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8');

let pass = 0, fail = 0;
function eq(actual, expected, label) {
  if (actual === expected) { pass++; console.log('ok: ' + label); }
  else { fail++; console.error('FAIL: ' + label + ' (got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(expected) + ')'); }
}

function fnBody(name) {
  let start = src.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('function missing from bundle: ' + name);
  let i = src.indexOf('{', start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    if (src[i] === '}') { depth--; if (!depth) break; }
  }
  return src.slice(start, i + 1);
}

const openConvo = fnBody('openConvo');
eq(openConvo.indexOf('addMessageActions(') >= 0, true, 'openConvo wires message actions');
eq(openConvo.indexOf('t.reply') >= 0, true, 'restored reply text passed to actions');
eq(openConvo.indexOf('t.user') >= 0, true, 'restored question passed to actions');

const rowAt = src.indexOf('row.innerHTML');
const rowWindow = src.slice(rowAt, rowAt + 4500);
for (const action of ['copy', 'up', 'down', 'share', 'speak', 'second-opinion']) {
  eq(rowWindow.indexOf(action) >= 0, true, 'action row includes ' + action);
}

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
