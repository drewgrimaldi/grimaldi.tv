// Bayesian per-band calibration: fit + apply + call-site wiring.
//
// The fit (fitBandCalibration) and apply (applyBandCalibration) helpers blend
// each confidence band's historical hit rate with the raw stated confidence
// via Bayesian shrinkage (prior weight 10): thin bands stay near raw, deep
// bands converge to their real hit rate. Tests the REAL bundle functions by
// extracting them from ../src/index.js (never a copy), plus a wiring guard
// that the /api/chat application block is present, down-only, and enabled
// (not `void finalCalibrationParams`). Runs under plain node, no dependencies.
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

for (const fn of ['fitBandCalibration', 'applyBandCalibration']) {
  eval(extract(fn));
}

let pass = 0, fail = 0;
function eq(a, b, msg) {
  if (a === b) { pass++; console.log('ok: ' + msg); }
  else { fail++; console.log('FAIL: ' + msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
}
function rec(conf, result) {
  return { fields: { 'Confidence %': conf, 'Result': result } };
}

(function () {
  // Below the 20-graded minimum the fit returns null: calibration no-ops.
  const thin = [];
  for (let i = 0; i < 10; i++) thin.push(rec(0.55, 'Win'));
  for (let i = 0; i < 9; i++) thin.push(rec(0.62, 'Loss'));
  eq(fitBandCalibration(thin), null, 'fit returns null under 20 graded picks');
  eq(applyBandCalibration(70, null), 70, 'apply with null params passes raw through');

  // Overconfident 60-69% band (52 wins of 100 at ~0.64): a fresh 64 must
  // come DOWN toward the band's real hit rate, not stay put.
  const over = [];
  for (let i = 0; i < 52; i++) over.push(rec(0.64, 'Win'));
  for (let i = 0; i < 48; i++) over.push(rec(0.64, 'Loss'));
  const params = fitBandCalibration(over);
  eq(params !== null, true, 'fit returns params at n=100');
  eq(params.n, 100, 'fit reports total graded count');
  const cal = applyBandCalibration(64, params);
  eq(typeof cal, 'object', 'apply returns detail object when fitted');
  eq(cal.pct < 64, true, 'overconfident 60-69 band pulls 64 down (got ' + cal.pct + ')');
  eq(cal.bucketLabel, '60-69%', 'correction attributed to the right band');

  // Thin 80-89% band (1-1) beside a deep 50-59% band: shrinkage keeps the
  // thin band near raw instead of overfitting to noise.
  const mixed = [];
  for (let i = 0; i < 14; i++) mixed.push(rec(0.55, 'Win'));
  for (let i = 0; i < 11; i++) mixed.push(rec(0.55, 'Loss'));
  mixed.push(rec(0.85, 'Win'));
  mixed.push(rec(0.85, 'Loss'));
  const mixedParams = fitBandCalibration(mixed);
  eq(mixedParams !== null, true, 'fit returns params at n=27');
  const thinCal = applyBandCalibration(85, mixedParams);
  eq(Math.abs(thinCal.pct - 85) <= 8, true, 'thin 80-89 band stays near raw (got ' + thinCal.pct + ')');

  // Wiring: the application block must be live in the /api/chat handler.
  eq(src.includes('applyBandCalibration(rawConfidence, finalCalibrationParams)'), true, 'application block calls apply on finalCalibrationParams');
  eq(src.includes('if (calibratedConfidence > rawConfidence) calibratedConfidence = rawConfidence;'), true, 'application block keeps the down-only clamp');
  eq(/^\s*void finalCalibrationParams;$/m.test(src), false, 'calibration kill-switch is gone');

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
