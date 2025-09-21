function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function ema(values, alpha = 0.5) {
  if (!values.length) return 0;
  let e = values[0];
  for (let i = 1; i < values.length; i++) {
    e = alpha * values[i] + (1 - alpha) * e;
  }
  return e;
}

function linearTrend(values) {
  if (values.length < 2) return 0;
  const n = values.length;
  const xs = Array.from({ length: n }, (_, i) => i);
  const meanX = avg(xs);
  const meanY = avg(values);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (values[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  if (den === 0) return 0;
  return num / den; // slope per session
}

function autoTargets(historyRows, feat) {
  let baseWpm = feat.wpm;
  if (historyRows.length >= 3) {
    const w = historyRows.map((r) => r.wpm);
    baseWpm = ema(w, 0.5);
  }
  const target_wpm = Math.max(140, Math.min(160, Math.round(baseWpm)));
  const target_filler = Math.max(1, Math.round(feat.filler_per_min * 0.75 * 10) / 10);
  const target_long_ratio = Math.max(0, Math.round(Math.max(0, feat.sentence_long_ratio - 0.05) * 100) / 100);
  return { target_wpm, target_filler, target_long_ratio };
}

function summarizeProgress(historyRows) {
  const out = {};
  if (historyRows.length >= 2) {
    const w = historyRows.map((r) => r.wpm);
    const f = historyRows.map((r) => r.filler_per_min);
    const o = historyRows.map((r) => r.overall_score);
    out.wpm_trend_per_session = Number(linearTrend(w).toFixed(4));
    out.filler_per_min_trend_per_session = Number(linearTrend(f).toFixed(4));
    out.overall_score_trend_per_session = Number(linearTrend(o).toFixed(4));
  }
  return out;
}

module.exports = { ema, linearTrend, autoTargets, summarizeProgress };
