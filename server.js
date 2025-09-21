const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { OpenAI, Configuration } = require("openai");
const multer = require("multer");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

dotenv.config();

// Initialize OpenAI API
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
const port = 3000;
const upload = multer({ dest: "uploads/" });

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  console.log(process.env.OPENAI_API_KEY);
  res.send("Hello World from Express123!");
});

// Define a route to handle questions
app.post("/ask", async (req, res) => {
  try {
    const userMessage =
      "Evaluate this argument: " +
      req.body.message +
      ". From the topic: " +
      "Is homework educational?";

    const prompt = `
        Evaluate the following student's argument on the topic "Is homework educational?". 
        For each of the following aspects, rate the argument on a scale of 1 to 10 (1 being very weak, 10 being very strong):
        - Logical consistency
        - Persuasiveness
        - Use of evidence
        - Structure and clarity
        - Grammar and presentation

        Then, based on these individual ratings, provide an **overall score** for the argument on a scale of 1 to 10, and explain the reasoning behind the scores you gave.

        Argument:
         "${req.body.message}"

        You need to:
        - Rate the argument on each aspect mentioned above.
        - Provide suggestions for improvement in each of the areas.
        - Give an overall score for the argument and explain why.
        `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    console.log(response.choices[0].message.content);
    const reply = response.choices[0].message.content;

    res.status(200).json({ reply });
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    res
      .status(500)
      .json({ error: "An error occurred while processing your request." });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});





