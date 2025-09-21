const fs = require("fs");
const path = require("path");

const HISTORY_DIR = path.join(__dirname, "..", "..", "history");

function loadHistory(userId) {
  const file = path.join(HISTORY_DIR, `${userId}.csv`);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf-8").trim();
  if (!raw) return [];
  const lines = raw.split(/\r?\n/);
  const header = lines.shift().split(",");
  return lines.map((ln) => {
    const vals = ln.split(",");
    const row = {};
    header.forEach((c, i) => (row[c] = vals[i]));
    ["wpm", "filler_per_min", "sentence_mean_len", "sentence_long_ratio", "repeat_ratio", "overall_score"].forEach(
      (k) => {
        if (row[k] !== undefined) row[k] = Number(row[k]);
      }
    );
    return row;
  });
}

function appendHistory(userId, session, feat, scores) {
  const file = path.join(HISTORY_DIR, `${userId}.csv`);
  const header =
    "timestamp,session,wpm,filler_per_min,sentence_mean_len,sentence_long_ratio,repeat_ratio,overall_score";
  const row = [
    new Date().toISOString(),
    session,
    feat.wpm.toFixed(6),
    feat.filler_per_min.toFixed(6),
    feat.sentence_mean_len.toFixed(6),
    feat.sentence_long_ratio.toFixed(6),
    feat.repeat_ratio.toFixed(6),
    scores.overall_score.toFixed(6),
  ].join(",");

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, header + "\n" + row + "\n", "utf-8");
  } else {
    fs.appendFileSync(file, row + "\n", "utf-8");
  }
}

module.exports = { loadHistory, appendHistory };
