// app.js is the main control center of your website.
// It sets up Express, configures it, and defines how it handles requests.

const express = require("express");
// Import the Express library — like saying "give me the tools to build a website"
const app = express();
// Create the application itself — this IS your website

const session = require("express-session"); // to store data in the session
const cookieParser = require("cookie-parser"); // to parse the cookies

app.use(express.urlencoded({ extended: false })); // lets Express read form data (POST forms)
app.use(express.json());                          // lets Express read JSON data

app.use(cookieParser()); // lets Express read cookies from the browser
app.use(session({
  secret: "joora-secret",      // secret key used to sign the session cookie
  resave: false,               // do not save session if nothing changed
  saveUninitialized: false,    // do not save an empty session
}));

const db = require("./db");    // import the database connection function from db.js
db.connectToDatabase();        // connect to MongoDB Atlas

// Middleware — runs on every request to make the logged-in user available in all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.set("view engine", "ejs");
// Tell Express that pages are written in EJS

app.use(express.static("public"));
// Serve any files inside the "public" folder directly (CSS, images, etc.)

const indexRouter = require("./routes/index");
app.use("/", indexRouter);
// Import routes from routes/index.js and use them for every URL starting with "/"

app.use((req, res) => {
  res.status(404).render("404");
});
// Catch any URL that doesn't match a route and show the 404 page

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
// Start the website on port 3000
