// src/server.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());


const HISTORY_DIR = path.join(__dirname, "..", "history");
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(HISTORY_DIR)) fs.mkdirSync(HISTORY_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// routes
const analyzeRouter = require("./routes/analyze");
app.use("/", analyzeRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
