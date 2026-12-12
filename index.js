const express = require("express");
const multer = require("multer");
const pdf_parser = require("pdf-parse");
const fs = require("fs");

const app = express();
const upload = multer({ dest: "uploads/" });
app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});

app.post("/uploads", upload.single("pdf"), async (req, res) => {
  // res.send("File uploaded successfully");
  const dataBuffer = fs.readFileSync(req.file.path);
  const pdfData = await pdf_parser(dataBuffer);
  // const text = pdfData.text;
  res.send(pdfData);
});

app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
