const express = require("express");
//calling the express library
const router = express.Router();
//creating a router object to access the routing system from Express

router.get(["/", "/home"], (req, res) => {
  res.render("home");
});

router.get(["/", "/about"], (req, res) => {
  res.render("about");
});
//When someone opens the root URL / ,or /home — show them home.ejs

module.exports = router;
//This exports the routes so app.js can import and use them

/* (SYNTAX) `
  .get ===> the http method type (get) means the user wants data
  .post ===> the http method type (post) means the user is sending data
  (/path) ===> the data that the user wants to access
  ,(req, res) => {
  res.render("###"); ===>what the server sends back to the user
*/