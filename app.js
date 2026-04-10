//tha app.js is the main control center of your website, it sets up express, configures it, and define how the handles requests.

const express = require("express");
// This import the Express library into your project — like saying "give me the tools to build a website"
const app = express();
//This creates the application itself — this IS your website

app.set("view engine", "ejs");
//This tells the app "my pages are written in EJS"

app.use(express.static("public"));
//This says "any images or CSS inside the "public" folder, serve them directly"

const indexRouter = require("./routes/index");
app.use("/", indexRouter);
//Imports routes from index.js, and tells express to use those routs for any URL starting with "/"

app.use((req, res) => {
  res.status(404).render("404");
});
//Catches any request that doesn't match your routes,if the server sends a 404 status code,it will render the 404.ejs page

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
//Start the website on port 3000


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
// For Render