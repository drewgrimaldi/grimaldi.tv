// Logged Confidence must equal the picked side's real simulation %.
//
// Regression: the post-hoc band-calibration rewrite used to pull the
// sim-locked number DOWN toward historical band hit rates (sim 64% shown
// and logged as 49%), so Confidence % disagreed with the logged Team A/B
// split. Tests the REAL bundle functions by extracting them from
// ../src/index.js (never a copy). Runs under plain node, no dependencies.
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
  return { code: src.slice(start, i + 1), start, end: i + 1 };
}

const needed = ['stripDiacritics', 'matchName', 'teamNickname', 'oddsNameMatches',
  'simPctForWinner', 'simulationFromPickTag', 'lockPickToSimulation', 'extractPick'];
const ranges = {};
for (const fn of needed) {
  const r = extract(fn);
  ranges[fn] = r;
  eval(r.code);
}

let pass = 0, fail = 0;
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; console.error('FAIL: ' + msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
}

// Pipeline replay: same steps /api/chat runs (extractPick -> sim lock ->
// Airtable field math), with no calibration rewrite in between.
function loggedFields(tag, sim) {
  const { pick } = extractPick(tag);
  const s = sim || simulationFromPickTag(pick);
  lockPickToSimulation(pick, s, '');
  return {
    // Same math as logBetToAirtable's Airtable write.
    confidence: Number.isFinite(pick.confidence) ? pick.confidence / 100 : void 0,
    teamA: Number.isFinite(pick.teamAWinPct) ? pick.teamAWinPct / 100 : void 0,
    teamB: Number.isFinite(pick.teamBWinPct) ? pick.teamBWinPct / 100 : void 0,
    winner: pick.winner,
  };
}

// Ohio State shape: model understates at 49, sim says 64/36.
(function () {
  const f = loggedFields(
    '[PICK: NCAAF | Ohio State Buckeyes vs Texas Longhorns | Ohio State Buckeyes | 49 | 2026-09-12 | 64 | 36] x.',
    { nameA: 'Ohio State Buckeyes', winPctA: 64, nameB: 'Texas Longhorns', winPctB: 36 });
  eq(f.confidence, 0.64, 'favorite pick logs sim %');
  eq(f.teamA + f.teamB, 1, 'sides sum to 100');

  // Temple shape: underdog pick logs its own side, not the max.
  const g = loggedFields(
    '[PICK: NCAAF | Penn State vs Temple | Temple | 49 | 2026-09-12 | 44 | 56] x.',
    { nameA: 'Penn State', winPctA: 44, nameB: 'Temple', winPctB: 56 });
  eq(g.confidence, 0.56, 'underdog pick logs picked side sim %');

  // Tag-only fallback path (lastSim null): still locks to the tag split.
  const h = loggedFields(
    '[PICK: NCAAF | Oregon Ducks vs Oklahoma State Cowboys | Oregon Ducks | 52 | 2026-09-12 | 68 | 32] x.',
    null);
  eq(h.confidence, 0.68, 'tag-fallback path logs sim %');

  // Structural guard: every pick.confidence write in the bundle must live
  // inside a sim-locking function (lockPickToSimulation /
  // applyTennisFiftyFiftyLock), the sanctioned band-calibration block, or
  // the sanctioned tennis 50/50 stand (applyTennisFiftyFiftyStand, which only
  // ever writes the honest 50/50 coin-flip values).
  // The calibration block is a deliberate down-only exception (restored per
  // Drew's call): sim lock sets the number first, calibration may only pull
  // it DOWN toward the band's historical hit rate, never above the sim.
  const lockRanges = [ranges.lockPickToSimulation, extract('applyTennisFiftyFiftyLock'), extract('applyTennisFiftyFiftyStand')];
  const calAnchor = 'if (pick && !isFiftyFiftyWinner(pick.winner) && typeof pick.confidence';
  const calStart = src.indexOf(calAnchor);
  eq(calStart >= 0, true, 'band-calibration application block present');
  let calEnd = -1;
  if (calStart >= 0) {
    let i = src.indexOf('{', calStart), depth = 0;
    for (; i < src.length; i++) {
      if (src[i] === '{') depth++;
      if (src[i] === '}') { depth--; if (!depth) break; }
    }
    calEnd = i;
  }
  const calBlock = calStart >= 0 ? src.slice(calStart, calEnd) : '';
  eq(/calibratedConfidence > rawConfidence/.test(calBlock), true, 'calibration block keeps down-only clamp');
  const writes = [];
  const writeRe = /pick\.confidence =(?!=)/g;
  let m;
  while ((m = writeRe.exec(src)) !== null) writes.push(m.index);
  eq(writes.length > 0, true, 'bundle writes pick.confidence somewhere');
  const allowed = lockRanges.concat([{ start: calStart, end: calEnd }]);
  const strays = writes.filter((k) => !allowed.some((r) => k > r.start && k < r.end));
  eq(strays.length, 0, 'no pick.confidence rewrite outside sim lock + calibration + fifty stand');

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
