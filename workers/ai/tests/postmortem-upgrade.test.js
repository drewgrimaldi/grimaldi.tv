// Postmortem upgrade: the loop must check its own homework. Adjustments
// activate on repeated loss tags, calibration overlap softens the
// conservatism pull instead of double-counting, and adjustments that stop
// working (or start overcorrecting) retire with a reason. Runs under plain
// node, no dependencies. Tests the REAL postmortemActives,
// highBandCorrectionPoints, postmortemTransitions and
// getPostmortemSimAdjustments extracted from ../src/index.js (never a copy).
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8');

function extract(name) {
  let start = src.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('function missing from bundle: ' + name);
  if (src.slice(start - 6, start) === 'async ') start -= 6;
  let i = src.indexOf('{', start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    if (src[i] === '}') { depth--; if (!depth) break; }
  }
  return src.slice(start, i + 1);
}

// normalizeLeague is a pure name mapper; the identity stub behaves
// identically for already-normalized league keys used below.
function normalizeLeague(s) { return s; }
var _postmortemCache = { at: 0, byLeague: {} };
var _postmortemOverlap = { at: 0, under: 0, over: 0 };

// Stubs for the classifier's bundle dependencies (extracted classifyLossReason
// and formatPostmortemLine resolve these from this scope when eval'd).
function normalizeConfPct(conf) {
  if (typeof conf !== "number" || !Number.isFinite(conf)) return null;
  return Math.round(conf > 1 ? conf : conf * 100);
}
function marketFadePoints(fields) { return (fields && fields.__testFade) || 0; }
function parseLoggedStarters(notes) { return []; }
function starterNamesMatch(a, b) { return false; }

eval(extract('postmortemActives'));
eval(extract('postmortemAdjTag'));
eval(extract('highBandCorrectionPoints'));
eval(extract('postmortemTransitions'));
eval(extract('getPostmortemSimAdjustments'));
eval(extract('parseScoreMargin'));
eval(extract('classifyMarginTags'));
eval(extract('postmortemVerdict'));
eval(extract('classifyLossReason'));
eval(extract('formatPostmortemLine'));

let pass = 0, fail = 0;
function show(v) {
  try { return JSON.stringify(v); } catch (e) { return String(v); }
}
function eq(actual, expected, label) {
  if (actual === expected) { pass++; console.log('ok: ' + label); }
  else { fail++; console.error('FAIL: ' + label + ' (got ' + show(actual) + ', want ' + show(expected) + ')'); }
}
const NOW = 1789300000000;
const DAY = 86400 * 1000;

(async () => {
  // 1. Activations fire at the documented thresholds, silent below them.
  eq(JSON.stringify(postmortemActives(10, { high_confidence_miss: 5 })), JSON.stringify(['extraConservatism']), 'conservatism fires at 8/4');
  eq(JSON.stringify(postmortemActives(7, { high_confidence_miss: 5 })), JSON.stringify([]), 'conservatism stays off below 8 losses');
  eq(JSON.stringify(postmortemActives(10, { wrong_probable: 3, dummy_era: 2 })), JSON.stringify(['starterLockScale', 'requireMorePitcherSample']), 'starter and ERA rules fire');
  eq(JSON.stringify(postmortemActives(0, {})), JSON.stringify([]), 'quiet league fires nothing');

  // 2. High-band correction signal reads both directions.
  eq(JSON.stringify(highBandCorrectionPoints(null)), JSON.stringify({ under: 0, over: 0 }), 'no calibration means no signal');
  const under = highBandCorrectionPoints({ buckets: [{ label: '70-79%', min: 0.7, max: 0.8, wins: 3, losses: 7 }] });
  eq(under.under >= 5, true, 'under-hitting bands report cover points');
  const small = highBandCorrectionPoints({ buckets: [{ label: '70-79%', min: 0.7, max: 0.8, wins: 1, losses: 0 }] });
  eq(JSON.stringify(small), JSON.stringify({ under: 0, over: 0 }), 'small samples ignored');
  const over = highBandCorrectionPoints({ buckets: [{ label: '80-89%', min: 0.8, max: 0.9, wins: 9, losses: 0 }] });
  eq(over.over < -5, true, 'over-hitting bands report overcorrection');

  // 3. First trigger records an activation baseline.
  let t = postmortemTransitions(
    { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, totalLosses: 40, actives: ['extraConservatism'] } },
    {}, 0, NOW);
  eq(t.changed, true, 'activation writes state');
  eq(t.next.NFL.extraConservatism.state, 'active', 'activation recorded');
  eq(t.next.NFL.extraConservatism.tagCount, 5, 'activation keeps tag baseline');

  // 4. Tag rate halved after 8+ new losses: working, baseline refreshed.
  const active = { NFL: { extraConservatism: { state: 'active', at: NOW - 10 * DAY, nLosses: 10, totalLosses: 40, tagCount: 6 } } };
  t = postmortemTransitions(
    { NFL: { nLosses: 10, tags: { high_confidence_miss: 2 }, totalLosses: 50, actives: ['extraConservatism'] } },
    active, 0, NOW);
  eq(t.changed, true, 'working verdict writes');
  eq(t.next.NFL.extraConservatism.state, 'active', 'working adjustment stays on');
  eq(t.next.NFL.extraConservatism.tagCount, 2, 'baseline refreshed to new rate');

  // 5. Tag rate not shrinking: ineffective, retired with reason.
  t = postmortemTransitions(
    { NFL: { nLosses: 12, tags: { high_confidence_miss: 7 }, totalLosses: 52, actives: ['extraConservatism'] } },
    active, 0, NOW);
  eq(t.next.NFL.extraConservatism.state, 'retired', 'ineffective adjustment retired');
  eq(t.next.NFL.extraConservatism.reason, 'ineffective', 'retire reason recorded');

  // 6. High bands over-hitting while the pull is on: overcorrect, retired.
  t = postmortemTransitions(
    { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, totalLosses: 44, actives: ['extraConservatism'] } },
    active, -6, NOW);
  eq(t.next.NFL.extraConservatism.reason, 'overcorrect', 'overcorrection retired');

  // 7. Retired entries hold until the 30-day sunset, then clear.
  const retired = { NFL: { extraConservatism: { state: 'retired', retiredAt: NOW - 10 * DAY, reason: 'ineffective' } } };
  t = postmortemTransitions(
    { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, totalLosses: 60, actives: ['extraConservatism'] } },
    retired, 0, NOW);
  eq(t.next.NFL.extraConservatism.state, 'retired', 'retired holds before sunset');
  eq(t.changed, false, 'holding writes nothing');
  const old = { NFL: { extraConservatism: { state: 'retired', retiredAt: NOW - 31 * DAY, reason: 'ineffective' } } };
  t = postmortemTransitions(
    { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, totalLosses: 70, actives: ['extraConservatism'] } },
    old, 0, NOW);
  eq(t.next.NFL.extraConservatism.state, 'active', 'sunset re-activates a still-firing pattern');
  eq(t.next.NFL.extraConservatism.tagCount, 5, 're-activation takes a fresh baseline');

  // 8. Pattern faded: record dropped, nothing lingers.
  t = postmortemTransitions(
    { NFL: { nLosses: 3, tags: {}, totalLosses: 45, actives: [] } },
    active, 0, NOW);
  eq(t.next.NFL, undefined, 'faded pattern drops its record');

  // 9. The real adjustments function honors retire + overlap states.
  _postmortemCache = { at: NOW, byLeague: { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, adjRetired: {} } } };
  _postmortemOverlap = { at: Date.now(), under: 0, over: 0 };
  let adj = getPostmortemSimAdjustments('NFL');
  eq(adj.extraConservatism, 0.9, 'firing pull is full strength with no overlap');
  _postmortemOverlap = { at: Date.now(), under: 6, over: 0 };
  adj = getPostmortemSimAdjustments('NFL');
  eq(adj.extraConservatism, 0.95, 'overlap softens the pull instead of double-counting');
  eq(adj.note.indexOf('softened') >= 0, true, 'softening is labeled in the note');
  _postmortemOverlap = { at: 0, under: 0, over: 0 };
  _postmortemCache = { at: NOW, byLeague: { NFL: { nLosses: 10, tags: { high_confidence_miss: 5 }, adjRetired: { extraConservatism: { state: 'retired', retiredAt: Date.now(), reason: 'ineffective' } } } } };
  adj = getPostmortemSimAdjustments('NFL');
  eq(adj.extraConservatism, 1, 'retired pull stays off');
  eq(adj.note.indexOf('retired (ineffective)') >= 0, true, 'retire reason surfaced');
  _postmortemCache = { at: NOW, byLeague: { MLB: { nLosses: 2, tags: {}, adjRetired: {} } } };
  adj = getPostmortemSimAdjustments('MLB');
  eq(adj.extraConservatism, 1, 'quiet league untouched');
  eq(adj.note, '', 'quiet league adds no note');

  // 10. Score margins parse from the grade-line format.
  eq(parseScoreMargin("Stars: 35 - Stripes: 14"), 21, 'margin parses from score summary');
  eq(parseScoreMargin("A: 24 - B: 23"), 1, 'one-point margin parses');
  eq(parseScoreMargin("A: 3 - B: 3"), 0, 'tie parses as zero');
  eq(parseScoreMargin("no score here"), null, 'garbage gives null');
  eq(parseScoreMargin(null), null, 'null gives null');
  eq(parseScoreMargin("Auto-graded 2026-09-13: Stars: 35 - Stripes: 14"), 21, 'margin found inside Notes grade line');

  // 11. Margin tags are league-aware.
  eq(JSON.stringify(classifyMarginTags("A: 35 - B: 14", "NFL")), JSON.stringify(["rout"]), 'NFL blowout tags rout');
  eq(JSON.stringify(classifyMarginTags("A: 24 - B: 23", "NFL")), JSON.stringify(["one_score"]), 'NFL one-pointer tags one_score');
  eq(JSON.stringify(classifyMarginTags("A: 24 - B: 10", "NFL")), JSON.stringify([]), 'NFL mid margin tags nothing');
  eq(JSON.stringify(classifyMarginTags("A: 10 - B: 2", "MLB")), JSON.stringify(["rout"]), 'MLB blowout tags rout');
  eq(JSON.stringify(classifyMarginTags("A: 5 - B: 4", "MLB")), JSON.stringify(["one_score"]), 'MLB one-run tags one_score');
  eq(JSON.stringify(classifyMarginTags("A: 35 - B: 14", "TENNIS")), JSON.stringify([]), 'unbanded league tags nothing');

  // 12. Verdicts say why, not just what.
  eq(postmortemVerdict(["rout", "high_confidence_miss"]), "sim misevaluated strength, not variance", 'rout verdict');
  eq(postmortemVerdict(["one_score"]), "the short end of variance, process intact", 'close-loss verdict');
  eq(postmortemVerdict(["market_called_it"]), "market was right to be colder", 'market verdict');
  eq(postmortemVerdict(["favorite_miss"]), "", 'tautology alone gets no verdict');

  // 13. Classifier: causal tags demote scoreboard tags, fallbacks intact.
  let tags = classifyLossReason({ League: "NFL", "Confidence %": 0.52, Notes: "" }, { scoreSummary: "A: 24 - B: 23" });
  eq(tags.indexOf("one_score") >= 0, true, 'close loss tags one_score');
  eq(tags.indexOf("coinflip_miss") >= 0, false, 'causal tag demotes coinflip_miss');
  tags = classifyLossReason({ League: "NFL", "Confidence %": 0.52, Notes: "" }, {});
  eq(tags.indexOf("coinflip_miss") >= 0, true, 'coinflip fallback intact with no signal');
  tags = classifyLossReason({ League: "NFL", "Confidence %": 0.72, Notes: "", __testFade: 8 }, { scoreSummary: "A: 35 - B: 14" });
  eq(tags.indexOf("rout") >= 0, true, 'blowout tags rout');
  eq(tags.indexOf("market_called_it") >= 0, true, 'faded loss tags market_called_it');
  eq(tags.indexOf("high_confidence_miss") >= 0, true, 'high-confidence tag preserved for the loop');

  // 14. Autopsy line carries margin + verdict under the same prefix.
  const line = formatPostmortemLine({ League: "NFL", "Picked Winner": "Stars", "Confidence %": 0.72, Notes: "" }, ["high_confidence_miss", "rout"], { scoreSummary: "Stars: 35 - Stripes: 14" });
  eq(line.indexOf("POSTMORTEM:") === 0, true, 'autopsy keeps POSTMORTEM prefix');
  eq(line.indexOf("final margin 21") >= 0, true, 'autopsy states the margin');
  eq(line.indexOf("sim misevaluated strength") >= 0, true, 'autopsy states the verdict');

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('FAIL: harness threw: ' + (e && e.message)); console.error(e && e.stack); process.exit(1); });
