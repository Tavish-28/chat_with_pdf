const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");

require("dotenv").config();

const app = express();
const upload = multer({ dest: "uploads/" });

app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});
async function createEmbedding(text) {
  const response = await ai.models.generateContent({
    model: "gemini-4-neon", // was "Gemini 4 Neon"
    contents: `explain this pdf in simple text: ${chunks[0]}`,
  });

  return response.embeddings[0].values;
}
app.post("/uploads", upload.single("pdf"), async (req, res) => {
  console.log(req.body);
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const { text } = await pdfParse(dataBuffer);
    const chunks = text.split("\n\n");
    // fs.unlinkSync(Request.file.path);
    // const chunks = text.split("\n\n");
    // console.log(chunks[1]);

    const question = req.body.question;
    const matchedChunk = chunks.find((chunk) =>
      chunk.toLowerCase().includes("http"),
    );
    if (!matchedChunk) return res.status(404).send("No matching text found");
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: `Answer the question using the context: ${matchedChunk} and Questions is: ${question}`,
    });

    res.send(response.text);
  } catch (err) {
    console.log(err);
    res.status(500).send(err);
  } finally {
    if (req.file) fs.unlinkSync(req.file.path);
  }
});
app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
