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

const ai = new GoogleGenAI()({
  apiKey: process.env.Google_APi_KEY,
});
app.post("/uploads", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf_parser(dataBuffer);
    const text = pdfData.text;

    fs.unlinkSync(req.file.path);

    const chunks = text.split("\n");
    res.json({
      totalChunks: chunks.length,
      chunks,
    });
    console.log(chunks);
  } catch (err) {
    res.status(500).send("Could not read the PDF");
  }
});

app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
