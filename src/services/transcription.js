
const fs = require("fs");
const { toFile } = require("openai/uploads");
const { openai } = require("./openai");

async function transcribeWithOpenAI(cleanPath, model = "whisper-1") {
  const st = fs.statSync(cleanPath);
  if (!st.size) throw new Error("File is empty");

  const fileStream = fs.createReadStream(cleanPath);
  const fileForOpenAI = await toFile(fileStream, "audio.wav");

  const resp = await openai.audio.transcriptions.create({
    file: fileForOpenAI,
    model,
  });

  return { text: resp.text || "", duration_sec: resp.duration || null, raw: resp };
}

module.exports = { transcribeWithOpenAI };
