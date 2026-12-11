const express = require("express");
const app = express();
app.get("/", (req, res) => {
  app.listen("Welcome pdf-reader");
});
app.listen(3000, () => {
  console.log("hi welcome to 3000 port");
});
