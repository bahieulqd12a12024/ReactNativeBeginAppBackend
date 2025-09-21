const TEMPLATES = [
  "Pace: {wpm} wpm ({speed_desc}). Fillers: {fpm}/min ({filler_desc}). Structure: avg {sent_mean} words/sentence, {long_ratio}% long sentences ({struct_desc}). 👉 Focus this week: {tip1}; {tip2}. 🎯 Target: {target_wpm} wpm, fillers ≤ {target_filler}/min.",
  "You spoke at {wpm} wpm — {speed_desc}. Fillers: {fpm}/min — {filler_desc}. Structure: {struct_desc} (avg {sent_mean} words/sentence, {long_ratio}% long sentences). Focus on: {tip1}, {tip2}. Goal: {target_wpm} wpm, fillers ≤ {target_filler}/min.",
];

function renderFeedback(feat, scores, targets, tips) {
  const tpl = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
  return tpl
    .replace("{wpm}", Math.round(feat.wpm))
    .replace("{speed_desc}", scores.pace_desc)
    .replace("{fpm}", feat.filler_per_min.toFixed(1))
    .replace("{filler_desc}", scores.filler_desc)
    .replace("{sent_mean}", feat.sentence_mean_len.toFixed(1))
    .replace("{long_ratio}", Math.round(feat.sentence_long_ratio * 100))
    .replace("{struct_desc}", scores.structure_desc)
    .replace("{tip1}", tips[0] || "")
    .replace("{tip2}", tips[1] || "")
    .replace("{target_wpm}", targets.target_wpm)
    .replace("{target_filler}", targets.target_filler);
}

module.exports = { renderFeedback };
