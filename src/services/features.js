const EN_FILLERS = new Set(["um", "uh", "erm", "like", "you know", "sort of", "kind of"]);

function tokenizeSimple(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countFillers(tokens) {
  const low = tokens.map((t) => t.toLowerCase());
  let cnt = 0;
  const text = low.join(" ");
  for (const f of EN_FILLERS) {
    if (f.includes(" ")) {
      const re = new RegExp(`\\b${escapeRegExp(f.toLowerCase())}\\b`, "g");
      const m = text.match(re);
      if (m) cnt += m.length;
    } else {
      cnt += low.filter((w) => w === f.toLowerCase()).length;
    }
  }
  return cnt;
}

function sentenceSplit(text) {
  if (!text) return [];
  return text
    .replace(/[\r\n]+/g, " ")
    .split(/[\.!\?]+/g)
    .map((x) => x.trim())
    .filter(Boolean);
}

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function extractFeaturesFromTranscript(transOut) {
  const text = (transOut && transOut.text) || "";
  const tokens = tokenizeSimple(text);
  const wordCount = tokens.length;

  let durationSec = transOut?.duration_sec || null;
  if (!durationSec) {
    const approxMin = wordCount / 150.0;
    durationSec = Math.max(1.0, approxMin * 60.0);
  }
  const minutes = durationSec / 60.0;
  const wpm = minutes > 0 ? wordCount / minutes : 0;

  const fillers = countFillers(tokens);
  const fillerPerMin = minutes > 0 ? fillers / minutes : 0;

  const sents = sentenceSplit(text);
  const lens = sents.map((s) => tokenizeSimple(s).length);
  const sentenceMeanLen = lens.length ? avg(lens) : 0;
  const sentenceLongRatio = lens.length ? lens.filter((L) => L > 20).length / lens.length : 0;

  let repeatRatio = 0;
  if (wordCount > 0) {
    const freq = {};
    for (const w of tokens.map((t) => t.toLowerCase())) {
      freq[w] = (freq[w] || 0) + 1;
    }
    const top1 = Math.max(...Object.values(freq));
    repeatRatio = top1 / wordCount;
  }

  return {
    wpm,
    filler_per_min: fillerPerMin,
    sentence_mean_len: sentenceMeanLen,
    sentence_long_ratio: sentenceLongRatio,
    repeat_ratio: repeatRatio,
    duration_sec: durationSec,
    word_count: wordCount,
  };
}

module.exports = {
  extractFeaturesFromTranscript,
};
