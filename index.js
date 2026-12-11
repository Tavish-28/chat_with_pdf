const express = require("express");
const multer = require("multer");
const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/uploads", upload.single("pdf"), (req, res) => {
  res.send("File uploaded successfully");
  console.log(req.file);
});

app.get("/", (req, res) => {
  res.send("Welcome pdf-reader");
});
app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
