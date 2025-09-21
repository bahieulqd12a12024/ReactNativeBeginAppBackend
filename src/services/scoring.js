function binPace(wpm) {
  if (wpm < 110) return { score: 2, desc: "too slow" };
  if (wpm < 130) return { score: 3, desc: "slightly slow" };
  if (wpm <= 160) return { score: 4, desc: "good pace" };
  if (wpm <= 185) return { score: 3, desc: "slightly fast" };
  return { score: 2, desc: "too fast" };
}
function binFiller(fpm) {
  if (fpm <= 1.0) return { score: 5, desc: "very few" };
  if (fpm <= 2.0) return { score: 4, desc: "few" };
  if (fpm <= 3.0) return { score: 3, desc: "moderate" };
  if (fpm <= 5.0) return { score: 2, desc: "many" };
  return { score: 1, desc: "excessive" };
}
function binStructure(meanLen, longRatio, repeatRatio) {
  let score = 5;
  if (meanLen > 22) score -= 1;
  if (longRatio > 0.35) score -= 1;
  if (repeatRatio > 0.08) score -= 1;
  if (score < 1) score = 1;
  const descMap = {
    1: "unclear / repetitive",
    2: "somewhat unclear",
    3: "acceptable",
    4: "clear",
    5: "very clear",
  };
  return { score, desc: descMap[score] };
}

function scoreRubric(feat) {
  const pace = binPace(feat.wpm);
  const filler = binFiller(feat.filler_per_min);
  const structure = binStructure(feat.sentence_mean_len, feat.sentence_long_ratio, feat.repeat_ratio);
  const overall = Math.round((0.35 * pace.score + 0.40 * filler.score + 0.25 * structure.score) * 100) / 100;
  return {
    pace_score: pace.score,
    pace_desc: pace.desc,
    filler_score: filler.score,
    filler_desc: filler.desc,
    structure_score: structure.score,
    structure_desc: structure.desc,
    overall_score: overall,
  };
}

module.exports = { scoreRubric };
