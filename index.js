const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");

require("dotenv").config();

const app = express();
const upload = multer({ dest: "uploads/" });

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

async function createEmbedding(text) {
  const response = await ai.models.generateContent({
    model: "gemini-embedding-2", // was "Gemini 4 Neon"
    contents: text,
  });

  return response.embeddings[0].values;
}
app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});

app.post("/uploads", upload.single("pdf"), async (req, res) => {
  // console.log(req.body);
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const { text } = await pdfParse(dataBuffer);
    const chunks = text.split("\n\n").filter((chunk) => chunk.trim() != "");
    console.log(chunks);
    const question = req.body.question;
    const matchedChunk = chunks.find((chunk) =>
      chunk.toLowerCase().includes(question),
    );

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: `Answer the question using the context: ${matchedChunk} and Questions is: ${question}`,
    });

    const embeddings = await createEmbedding(chunks[0]);
    console.log(embeddings);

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
