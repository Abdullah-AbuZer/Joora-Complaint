const express = require("express");
//calling the express library
const router = express.Router();
//creating a router object to access only the routing functions from Express

// Fake data in array format --- to be replaced by database later
var items = [
  {
    id: 1,
    title: "Pothole on 4th Circle",
    status: "Open",
    description: "A large pothole has formed on the 4th circle near the bus stop. It is dangerous for cars and bikes.",
    location: "4th Circle, Block 4",
    date: "April 5, 2026"
  },
  {
    id: 2,
    title: "Broken Street Light on Airport Road",
    status: "In Progress",
    description: "The street light on Airport Road has been broken for two weeks. The area is very dark at night.",
    location: "Airport Road, Corner of Elm St",
    date: "April 2, 2026"
  },
  {
    id: 3,
    title: "Garbage Pile near Hussein Park",
    status: "Resolved",
    description: "A large pile of garbage was left near the entrance of Hussein Park. It has now been cleaned up.",
    location: "Hussein Park, North Gate",
    date: "March 28, 2026"
  }
];

// ===== Routes =====

/* (SYNTAX) 
  .get ===> the http method type (get) means the user wants data from the server
  .post ===> the http method type (post) means the user is sending data to the server
  (/path) ===> the exact data that the user wants to access
  ,(req, res) => {
  res.render("###"); ===> what is the page that the server sends back to the user
  res.json({###:"###"}); ===> send a jason message
  res.download("###.js"); ===> it will appear to the user a file to download 
*/

router.get(["/", "/home"], (req, res) => {
  res.render("home");
});
//When someone opens the root URL / ,or /home — show them home.ejs

router.get(["/about", "/team-info"], (req, res) => {
  res.render("about");
});
//When someone opens the about URL /about — show them about.ejs

router.get("/contact", (req, res) => {
  res.render("contact");
});
//When someone opens the contact URL /contact — show them contact.ejs

router.get("/features", (req, res) => {
  res.render("features", { items: items });
});
//When someone opens the features URL /features — show them features.ejs and pass the items array

router.get(
  ["/report_detail/:id", "/item_detail/:id", "/item/:id", "/report/:id"],
  (req, res) => {
    const item = items.find((i) => i.id === Number(req.params.id));

  // If no item is found with that ID, send a 404 status and show the 404.ejs page
  if (!item) {
    return res.status(404).render("404");
  }

  // If the item is found, show the item_detail.ejs page and pass the item data to it
  res.render("item_detail", { item: item });
});
module.exports = router;
//This exports the routes so app.js can import and use them
