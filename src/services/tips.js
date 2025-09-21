
const TIP_CATALOG = [
  {
    id: "slow_down_transitions",
    when: (f, s) => f.wpm > 160 && ["slightly fast", "too fast"].includes(s.pace_desc),
    text: "Pause ~0.5–0.8s before moving to the next key idea.",
  },
  {
    id: "filler_swap",
    when: (f, s) => f.filler_per_min > 3.0,
    text: "Replace 'um/uh/like' with a short breath or a repeat of your keyword.",
  },
  {
    id: "shorter_sentences",
    when: (f, s) => f.sentence_mean_len > 22 || f.sentence_long_ratio > 0.35,
    text: "Break long sentences into two shorter ones for clarity.",
  },
  {
    id: "reduce_repeat",
    when: (f, s) => f.repeat_ratio > 0.08,
    text: "Mark 1–2 key words per sentence to avoid repeating fillers.",
  },
];

function selectTips(feat, scores, k = 2) {
  let candidates = TIP_CATALOG.filter((t) => t.when(feat, scores));
  if (!candidates.length) candidates = TIP_CATALOG.slice(0, 2);
  return candidates.slice(0, k).map((c) => c.text);
}

module.exports = { selectTips };
