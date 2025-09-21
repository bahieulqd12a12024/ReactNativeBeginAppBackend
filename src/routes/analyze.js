const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { transcodeToWav16kMono } = require("../utils/ffmpeg");
const { transcribeWithOpenAI } = require("../services/transcription");
const { extractFeaturesFromTranscript } = require("../services/features");
const { scoreRubric } = require("../services/scoring");
const { appendHistory, loadHistory } = require("../services/history");
const { autoTargets, summarizeProgress } = require("../services/progression");
const { selectTips } = require("../services/tips");
const { renderFeedback } = require("../services/feedback");

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, "..", "..", "uploads"),
  limits: { fileSize: 200 * 1024 * 1024 },
});

router.get("/", (_req, res) => {
  res.send("Speech feedback API is running ✅");
});

router.post("/analyze-speech", upload.single("audio"), async (req, res) => {
  const userId = req.body.userId || "default_user";
  const session = req.body.session || (req.file ? req.file.originalname : "session");
  const audioPath = req.file?.path;

  if (!audioPath) return res.status(400).json({ error: "Missing audio file (field name: 'audio')." });

  let cleanPath;
  try {
    // Transcode → WAV 16k mono PCM
    cleanPath = path.join(path.dirname(audioPath), `${Date.now()}-clean.wav`);
    await transcodeToWav16kMono(audioPath, cleanPath);

    // Transcribe (Whisper)
    const trans = await transcribeWithOpenAI(cleanPath, "whisper-1");

    // Extract features (text-based)
    const feat = extractFeaturesFromTranscript(trans);

    // Scoring
    const scores = scoreRubric(feat);

    // History + progression
    appendHistory(userId, session, feat, scores);
    const historyRows = loadHistory(userId);
    const targets = autoTargets(historyRows, feat);
    const progress = summarizeProgress(historyRows);

    const tips = selectTips(feat, scores, 2);
    const feedback_text = renderFeedback(feat, scores, targets, tips);

    res.json({
      transcript_preview: (trans.text || "").slice(0, 400),
      features: feat,
      scores,
      targets,
      progress,
      tips,
      feedback_text,
    });
  } catch (err) {
    console.error("Analyze error:", err);
    res.status(500).json({ error: "Failed to analyze speech.", details: String(err.message || err) });
  } finally {
    try { fs.unlinkSync(audioPath); } catch {}
    try { if (cleanPath) fs.unlinkSync(cleanPath); } catch {}
  }
});

module.exports = router;
