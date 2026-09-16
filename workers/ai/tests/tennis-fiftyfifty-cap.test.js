// Tennis 50/50 daily cap: genuine coin flips stand, volume capped.
//
// Tennis-only: when the model calls 50/50 (or the sim split is within 2
// points of even), the pick stands as an honest 50/50 (logged, grades Push)
// instead of being forced onto a side — up to TENNIS_FIFTYFIFTY_DAILY_CAP
// per day (KV counter, ET day). Past the cap the request is declined as a
// too-close-to-call with nothing logged and no credit deducted. Tests the
// REAL bundle functions by extracting them from ../src/index.js (never a
// copy). Runs under plain node, no dependencies.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8');

function extract(name) {
  let start = src.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('function missing from bundle: ' + name);
  let p = src.indexOf('(', start), pd = 0, qi = p;
  for (; qi < src.length; qi++) {
    if (src[qi] === '(') pd++;
    if (src[qi] === ')') { pd--; if (!pd) break; }
  }
  let i = src.indexOf('{', qi), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    if (src[i] === '}') { depth--; if (!depth) break; }
  }
  return src.slice(start, i + 1);
}

for (const v of ['var TENNIS_FIFTYFIFTY_DAILY_CAP', 'var TENNIS_FIFTYFIFTY_CLOSE_MARGIN']) {
  const s = src.indexOf(v);
  if (s < 0) throw new Error('bundle constant missing: ' + v);
  eval(src.slice(s, src.indexOf(';', s) + 1));
}
for (const fn of ['normalizeLeague', 'isTennisPickLeague', 'isFiftyFiftyWinner',
  'isTennisFiftyFiftyCandidate', 'tennisFiftyFiftyDecision', 'applyTennisFiftyFiftyStand']) {
  eval(extract(fn));
}

let pass = 0, fail = 0;
function eq(a, b, msg) {
  if (a === b) { pass++; console.log('ok: ' + msg); }
  else { fail++; console.log('FAIL: ' + msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
}

(function () {
  const simEven = { nameA: 'Alcaraz', winPctA: 50, nameB: 'Sinner', winPctB: 50 };
  const simEdge = { nameA: 'Alcaraz', winPctA: 51, nameB: 'Sinner', winPctB: 49 };
  const simClear = { nameA: 'Alcaraz', winPctA: 60, nameB: 'Sinner', winPctB: 40 };

  // Candidate detection: tennis-only, model 50/50 or sim within 2 points.
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: '50/50' }, null), true, 'model-written 50/50 is a candidate even without sim');
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: 'no pick' }, null), true, 'model-written no-pick is a candidate');
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: 'Alcaraz' }, simEven), true, 'tennis 50/50 sim is a candidate');
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: 'Alcaraz' }, simEdge), true, 'tennis 51/49 sim is a candidate (boundary)');
  eq(isTennisFiftyFiftyCandidate({ league: 'WTA', winner: 'Swiatek' }, simEven), true, 'WTA counts as tennis');
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: 'Alcaraz' }, simClear), false, 'tennis 60/40 sim is not a candidate');
  eq(isTennisFiftyFiftyCandidate({ league: 'Tennis', winner: 'Alcaraz' }, null), false, 'tennis side with no sim is not a candidate');
  eq(isTennisFiftyFiftyCandidate({ league: 'NBA', winner: 'Celtics' }, simEven), false, 'non-tennis 51/49 is not a candidate');
  eq(isTennisFiftyFiftyCandidate(null, simEven), false, 'null pick is not a candidate');

  // Cap decision: stand under the cap, decline at/over it.
  eq(tennisFiftyFiftyDecision(0, 3), 'stand', 'empty day stands');
  eq(tennisFiftyFiftyDecision(2, 3), 'stand', 'under cap stands');
  eq(tennisFiftyFiftyDecision(3, 3), 'decline', 'at cap declines');
  eq(tennisFiftyFiftyDecision(10, 3), 'decline', 'over cap declines');
  eq(TENNIS_FIFTYFIFTY_DAILY_CAP, 3, 'bundle default cap is 3 per day');
  eq(tennisFiftyFiftyDecision(2), 'stand', 'default cap stands at 2 used');
  eq(tennisFiftyFiftyDecision(3), 'decline', 'default cap declines at 3 used');
  eq(TENNIS_FIFTYFIFTY_CLOSE_MARGIN, 2, 'bundle close margin is 2 points');

  // Stand: honest 50/50 values, split preserved, verdict in text.
  const stood = applyTennisFiftyFiftyStand(
    { league: 'Tennis', winner: 'Alcaraz', confidence: 64, matchup: 'Alcaraz vs Sinner' }, simEdge, 'long analysis...');
  eq(stood.pick.winner, '50/50', 'stand sets winner 50/50');
  eq(stood.pick.confidence, 50, 'stand sets confidence 50');
  eq(stood.pick.teamAWinPct, 51, 'stand keeps sim split A');
  eq(stood.pick.teamBWinPct, 49, 'stand keeps sim split B');
  eq(stood.text.includes('**50/50'), true, 'stand text carries the coin-flip verdict');
  eq(stood.text.includes('51/49'), true, 'stand text shows the real split');
  const noSim = applyTennisFiftyFiftyStand({ league: 'Tennis', winner: '50/50', confidence: 50 }, null, 'analysis');
  eq(noSim.pick.winner, '50/50', 'no-sim stand still sets 50/50');
  eq(noSim.text.includes('**50/50'), true, 'no-sim stand text carries verdict');
  const thru = applyTennisFiftyFiftyStand(null, null, 'hi');
  eq(thru.pick, null, 'null pick passes through');
  eq(thru.text, 'hi', 'null pick text untouched');

  // Wiring: handler gates tennis coin flips on the daily KV counter.
  eq(src.includes('isTennisFiftyFiftyCandidate(pick, sim)'), true, 'handler checks the candidate gate');
  eq(src.includes('tennis5050:'), true, 'daily counter key namespaced to tennis5050');
  eq(src.includes('await flipKv.put(flipKey'), true, 'stand increments the daily counter');
  eq(src.includes('pick: null, predictionsLeft: flipLeft'), true, 'decline returns no pick and keeps allowance');

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
