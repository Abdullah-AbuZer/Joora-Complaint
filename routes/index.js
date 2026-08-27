const express = require("express");
// calling the express library
const router = express.Router();
// creating a router object to access only the routing functions from Express

const Reports = require("../model/report");
// importing the report model to interact with the reports collection in the database
const Users = require("../model/user");
// importing the user model to interact with the users collection in the database

// ===== Routes =====

/* SYNTAX REMINDER
  router.get(path, handler)  — user is requesting data (opens a page)
  router.post(path, handler) — user is sending data (submits a form)
  res.render("page")         — send an EJS page back to the user
  res.redirect("/path")      — send the user to a different URL
*/

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// HOME ROUTE

router.get(["/", "/home"], (req, res) => {
  // Read the accessError from the session (set when an unauthorized user tried to reach /admin)
  // Then immediately delete it so it only shows once
  const accessError = req.session.accessError || null;
  delete req.session.accessError;

  // Pass accessError to home.ejs so it can show the red alert banner if needed
  res.render("home", { accessError });
});
// When someone opens / or /home — show home.ejs

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ABOUT ROUTE
router.get(["/about", "/team-info"], (req, res) => {
  res.render("about");
});
// When someone opens /about — show about.ejs

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// CONTACT ROUTE (GET) — show the form

router.get("/contact", (req, res) => {
  if (!req.session.user) {
    // user is not logged in — save where they wanted to go, then send them to login
    req.session.returnTo = "contact";
    return res.redirect("/login?from=contact");
  }
  res.render("contact");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// CONTACT ROUTE (POST) — handle the submitted form

router.post("/contact", async (req, res) => {
  if (!req.session.user) {
    req.session.returnTo = "contact";
    return res.redirect("/login?from=contact");
  }

  // Read values from the submitted form
  const issueTitle       = req.body.title;
  const city             = req.body.city;
  const area             = req.body.area;
  const street           = req.body.street;
  const issueCategory    = req.body.issueCategory;
  const issueDescription = req.body.Description;
  const status           = "Open"; // every new report starts as Open

  // Validate — make sure all required fields are filled
  if (!issueTitle || !city || !area || !street || !issueCategory) {
    return res.render("contact", {
      error: "Please fill the required fields",
      oldData: req.body,
    });
  }

  // Count how many reports already exist so we can assign the next web_id
  const reportCount = await Reports.countDocuments();

  // Build and save the new report document
  const newReport = new Reports({
    web_id:      reportCount + 1,
    title:       issueTitle,
    status:      status,
    description: issueDescription,
    location:    { city, area, street },
    category:    issueCategory,
    user_ID:     req.session.user.id,
  });
  await newReport.save();

  res.render("contact", { success: "Report submitted successfully!" });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// FEATURES ROUTE — show all reports with optional search

router.get("/features", async (req, res) => {
  const search        = (req.query.search || "").trim();
  const allowedFields = ["id", "title", "status", "location", "date"];
  const searchBy      = allowedFields.includes(req.query.searchBy) ? req.query.searchBy : "title";

  // Build a MongoDB filter object based on which field the user is searching
  let mongoQuery = {};

  if (search) {
    if (searchBy === "title") {
      // $regex = "contains", $options: "i" = case-insensitive
      mongoQuery = { title: { $regex: search, $options: "i" } };
    } else if (searchBy === "status") {
      mongoQuery = { status: { $regex: search, $options: "i" } };
    } else if (searchBy === "id") {
      // web_id is a number — convert the search string to a number first
      const numericId = Number(search);
      mongoQuery = !isNaN(numericId) ? { web_id: numericId } : { web_id: -1 };
    } else if (searchBy === "location") {
      // location is a nested object — search inside city, area, and street
      mongoQuery = {
        $or: [
          { "location.city":   { $regex: search, $options: "i" } },
          { "location.area":   { $regex: search, $options: "i" } },
          { "location.street": { $regex: search, $options: "i" } },
        ],
      };
    } else if (searchBy === "date") {
      // match reports whose date string contains what the user typed (e.g. "2026" or "04")
      mongoQuery = {
        $expr: {
          $regexMatch: {
            input: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            regex: search,
          },
        },
      };
    }
  }

  // Fetch matching reports, newest first
  const items = await Reports.find(mongoQuery).sort({ web_id: -1 });

  res.render("features", { items, search, searchBy });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ITEM DETAIL ROUTE — show one report by its web_id

router.get("/item/:id", async (req, res) => {
  // Find the report using web_id (the human-readable number, not MongoDB's _id)
  const item = await Reports.findOne({ web_id: Number(req.params.id) });

  if (!item) {
    return res.status(404).render("404"); // no report found — show 404 page
  }

  res.render("item_detail", { item });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// REGISTER ROUTE (GET) — show the registration form

router.get("/register", (req, res) => {
  res.render("register");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// REGISTER ROUTE (POST) — handle the submitted registration form

router.post("/register", async (req, res) => {
  const { firstName, lastName, email, password, confirmPassword } = req.body;

  // Make sure all fields are filled
  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    return res.render("register", {
      error: "Please fill the required fields",
      oldData: req.body,
    });
  }

  // Make sure the two password fields match
  if (password !== confirmPassword) {
    return res.render("register", {
      error: "Passwords do not match",
      oldData: req.body,
    });
  }

  try {
    // Create a new user document and save it to the database
    const newUser = new Users({
      name:     { first: firstName, last: lastName },
      email:    email,
      password: password,
    });
    await newUser.save();

    // Registration successful — redirect to login
    res.redirect("/login?from=register");

  } catch (err) {
    // MongoDB error code 11000 = duplicate key (email already exists)
    if (err.code === 11000) {
      return res.render("register", {
        error: "An account with that email already exists. Please try a different email.",
        oldData: req.body,
      });
    }
    // Any other database error
    return res.render("register", {
      error: "Registration failed. Please try again.",
      oldData: req.body,
    });
  }
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// LOGIN ROUTE (GET) — show the login page, with optional context messages

router.get("/login", (req, res) => {
  const from = req.query.from || "";

  if (from === "register") {
    return res.render("login", { success: "Registration successful! Please log in." });
  }
  if (from === "my_reports") {
    return res.render("login", { error: "Please log in to view your reports." });
  }
  if (from === "contact") {
    return res.render("login", { error: "Please log in to submit a report." });
  }

  res.render("login");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// LOGIN ROUTE (POST) — check credentials and start a session

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // Make sure both fields are filled
  if (!email || !password) {
    return res.render("login", { error: "Please fill in all fields" });
  }

  // Look for a user with this exact email and password in the database
  const foundUser = await Users.findOne({ email: email, password: password });

  if (!foundUser) {
    return res.render("login", { error: "Invalid email or password" });
  }

  // Login successful — save the user's info into the session
  // isAdmin is stored here so every route can check it without hitting the database again
  req.session.user = {
    email:     foundUser.email,
    firstName: foundUser.name.first,
    lastName:  foundUser.name.last,
    id:        foundUser._id,
    isAdmin:   foundUser.isAdmin,  // true for admins, false for regular users
  };

  // Redirect to the page they were trying to reach, or home if they came directly
  const redirectTo = req.session.returnTo || "/";
  delete req.session.returnTo; // clear the saved destination
  res.redirect(redirectTo);
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// LOGOUT ROUTE

router.get("/logout", (req, res) => {
  req.session.destroy(); // wipe the session completely
  res.redirect("/");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// MY REPORTS ROUTE — show only the reports belonging to the logged-in user

router.get("/my_reports", async (req, res) => {
  if (!req.session.user) {
    req.session.returnTo = "my_reports";
    return res.redirect("/login?from=my_reports");
  }

  // Fetch only the reports submitted by this user (matched by their MongoDB _id)
  const user_reports = await Reports.find({ user_ID: req.session.user.id });

  res.render("my_reports", {
    reports: user_reports,
    success: req.query.success || 0,
  });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// REMOVE REPORT ROUTE — delete one of the user's own reports

router.get("/remove/:web_id", async (req, res) => {
  await Reports.deleteOne({ web_id: req.params.web_id });
  res.redirect("/my_reports?success=1");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// COOKIE / PREFERENCES ROUTES

router.get("/cookie", (req, res) => {
  const currentLang = req.cookies.language; // read the saved language cookie
  res.render("cookie", { currentLang });
});

router.post("/cookie", (req, res) => {
  const { language } = req.body;
  res.cookie("language", language, { maxAge: 7 * 24 * 60 * 60 * 1000 }); // save for 7 days
  res.render("cookie", { currentLang: language, success: "Preference saved!" });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ADMIN PANEL — view all reports and all users (admin-only)

router.get("/admin", async (req, res) => {
  // Must be logged in
  if (!req.session.user) {
    return res.redirect("/login");
  }
  // Must be an admin — redirect regular users to home with a message
  if (!req.session.user.isAdmin) {
    req.session.accessError = "You do not have permission to access the Admin Panel.";
    return res.redirect("/");
  }

  // Fetch everything from the database
  const allReports = await Reports.find().sort({ web_id: -1 }); // newest first
  const allUsers   = await Users.find();

  // Count reports by status for the summary cards at the top
  const totalReports      = allReports.length;
  const openReports       = allReports.filter(r => r.status === "Open").length;
  const inProgressReports = allReports.filter(r => r.status === "In Progress").length;
  const resolvedReports   = allReports.filter(r => r.status === "Resolved").length;
  const totalUsers        = allUsers.length;

  res.render("admin", {
    allReports,
    allUsers,
    totalReports,
    openReports,
    inProgressReports,
    resolvedReports,
    totalUsers,
  });
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ADMIN — DELETE A REPORT

router.get("/admin/delete/:web_id", async (req, res) => {
  if (!req.session.user || !req.session.user.isAdmin) {
    req.session.accessError = "You do not have permission to access the Admin Panel.";
    return res.redirect("/");
  }
  await Reports.deleteOne({ web_id: req.params.web_id });
  res.redirect("/admin");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ADMIN — UPDATE REPORT STATUS

router.post("/admin/status/:web_id", async (req, res) => {
  if (!req.session.user || !req.session.user.isAdmin) {
    req.session.accessError = "You do not have permission to access the Admin Panel.";
    return res.redirect("/");
  }
  await Reports.findOneAndUpdate(
    { web_id: req.params.web_id },
    { status: req.body.status }
  );
  res.redirect("/admin");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ADMIN — MAKE A USER AN ADMIN

router.get("/admin/makeadmin/:id", async (req, res) => {
  if (!req.session.user || !req.session.user.isAdmin) {
    req.session.accessError = "You do not have permission to access the Admin Panel.";
    return res.redirect("/");
  }
  // Update isAdmin to true for the user with this MongoDB _id
  await Users.findByIdAndUpdate(req.params.id, { isAdmin: true });
  res.redirect("/admin");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ADMIN — REMOVE ADMIN RIGHTS FROM A USER

router.get("/admin/removeadmin/:id", async (req, res) => {
  if (!req.session.user || !req.session.user.isAdmin) {
    req.session.accessError = "You do not have permission to access the Admin Panel.";
    return res.redirect("/");
  }
  // Update isAdmin to false for the user with this MongoDB _id
  await Users.findByIdAndUpdate(req.params.id, { isAdmin: false });
  res.redirect("/admin");
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// STATISTICS ROUTE

router.get("/statistics", async (req, res) => {
  const total      = await Reports.countDocuments();
  const open       = await Reports.countDocuments({ status: "Open" });
  const inProgress = await Reports.countDocuments({ status: "In Progress" });
  const resolved   = await Reports.countDocuments({ status: "Resolved" });

  // calculate percentages — if total is 0, return 0 to avoid dividing by zero
  const openPercent       = total ? Math.round((open / total) * 100) : 0;
  const inProgressPercent = total ? Math.round((inProgress / total) * 100) : 0;
  const resolvedPercent   = total ? Math.round((resolved / total) * 100) : 0;

  // group reports by category and sort from most to least reported
  const categories = await Reports.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.render("statistics", {
    total,
    open,
    inProgress,
    resolved,
    openPercent,
    inProgressPercent,
    resolvedPercent,
    categories,
  });
});

module.exports = router;
// Export the router so app.js can import and use it
