const express = require("express");
const multer = require("multer");
const pdf_parser = require("pdf-parse");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");

require("dotenv").config();

const app = express();
const upload = multer({ dest: "uploads/" });

app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});

const ai = new GoogleGenAI({
  apiKey: process.env.Google_APi_KEY,
});
async function createEmbedding(text) {
  const response = await ai.models.generateContent({
    model: "gemini-4-neon", // was "Gemini 4 Neon"
    contents: `explain this pdf in simple text: ${chunks[0]}`,
  });

  return response.embeddings[0].values;
}
app.post("/uploads", upload.single("pdf"), async (req, res) => {
  console.log(req.file);
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf_parser(dataBuffer);
    const text = pdfData.text;

    fs.unlinkSync(req.file.path);

    const chunks = text.split("\n").filter((chunk) => chunk.trim() != "");
    console.log(chunks);

    const embeddings = await createEmbedding(chunks[0]);

    console.log(embeddings);

    const questions = req.body.questions;
    const matchedChunks = chunks.find((chunks) =>
      chunks.toLowerCase().includes(questions),
    );

    const response = await ai.models.generateContent({
      model: "Gemini 4 Neon",
      contents: `explain this pdf in simple text: ${chunks[0]}`,
    });
    res.json({ answer: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).send("Could not read the PDF123");
  }
});

app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
