const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const { GoogleGenAI } = require("@google/genai");
const { QdrantClient } = require("@qdrant/js-client-rest");

require("dotenv").config();

const app = express();
const upload = multer({ dest: "uploads/" });

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

const qdrant = new QdrantClient({
  url: process.env.QDRANT_URL,
});

const COLLECTION = "pdf_chunks";

async function createEmbedding(text) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
  });
  return response.embeddings[0].values;
}

app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});

app.post("/uploads", upload.single("pdf"), async (req, res) => {
  try {
    const question = req.body.question;
    if (!question) return res.status(400).send("Question is required");

    const dataBuffer = fs.readFileSync(req.file.path);
    const { text } = await pdfParse(dataBuffer);
    const chunks = text.split("\n\n").filter((c) => c.trim() != "");

    // Embed every chunk once
    const vectors = [];
    for (const chunk of chunks) {
      vectors.push(await createEmbedding(chunk));
    }

    // Recreate the collection so old PDFs don't mix in
    const exists = await qdrant.collectionExists(COLLECTION);
    if (exists.exists) await qdrant.deleteCollection(COLLECTION); //deletes the old collection if it's there. That way chunks from a previous PDF don't mix with the new one//
    await qdrant.createCollection(COLLECTION, {
      vectors: { size: vectors[0].length, distance: "Cosine" },
    });

    // Store chunks in Qdrant
    await qdrant.upsert(COLLECTION, {
      wait: true,
      points: chunks.map((chunk, i) => ({
        id: i + 1,
        vector: vectors[i],
        payload: { text: chunk },
      })),
    });

    // Search with the question
    const questionVector = await createEmbedding(question);
    const results = await qdrant.query(COLLECTION, {
      query: questionVector,
      limit: 3,
      with_payload: true,
    });
    const context = results.points.map((r) => r.payload.text).join("\n\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `Answer the question using the context: ${context}\n\nQuestion: ${question}`,
    });

    res.send(response.text);
  } catch (err) {
    console.log(err);
    res.status(500).send(err.message);
  } finally {
    if (req.file) fs.unlinkSync(req.file.path);
  }
});

app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
