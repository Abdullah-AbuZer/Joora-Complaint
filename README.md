# Joora — City Problem Reporting Platform

Joora is a web platform that lets citizens report city problems (potholes, garbage, broken street lights, water leaks, etc.), track the status of their reports, and lets admins manage and resolve reports through a dedicated Admin Panel.

**Live Demo:** [https://joora-complaint.onrender.com](https://joora-complaint.onrender.com)

> ⚠️ **Note:** The app is hosted on Render's free tier, so the server may take **30–60 seconds** to spin up on the first request if it has been inactive. Please be patient on first load.
>
> ⚠️ **Note:** The database is hosted on MongoDB Atlas free tier. If the app shows a database connection error, the Atlas cluster may have been **paused due to inactivity**.

---

## Features

- **Report Submission** — Citizens can submit complaints with a title, category, description, and location (city / area / street).
- **My Reports** — Logged-in users can view and track the status of the reports they've submitted, and remove their own reports.
- **Authentication** — Register/login system using `express-session`, with session-based user state available across all pages.
- **Admin Panel** — Admin-only dashboard with:
  - Summary cards (overview stats)
  - Full reports table with status updates and delete actions
  - Users table with role management (Make Admin / Remove Admin)
  - Route protection: non-admins are redirected with a flash message if they try to access admin routes
- **Statistics** — `/statistics` route showing aggregated data on reports (via MongoDB aggregation queries).
- **Search & Filter** — Search reports/complaints by title, status, location, date, etc.
- **Cookie Preferences** — Language preference stored via cookies.
- **Responsive Design** — Built with Bootstrap 5.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Templating | EJS |
| Styling | Bootstrap 5 + custom CSS (CSS variables for theming) |
| Database | MongoDB Atlas (via Mongoose) |
| Auth/Sessions | express-session, cookie-parser |
| Validation | express-validator |
| Dev Tools | nodemon |
| Hosting | Render (app) + MongoDB Atlas (database) |

---

## Project Structure (Key Files)

```
├── app.js                 # Main entry point — Express setup, middleware, session config
├── db.js                  # MongoDB connection logic
├── model/
│   ├── user.js             # User schema (Mongoose)
│   └── report.js           # Report schema (Mongoose)
├── routes/
│   └── index.js            # All app routes
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   ├── footer.ejs
│   │   └── search_box.ejs
│   ├── home.ejs
│   ├── about.ejs
│   ├── features.ejs
│   ├── item_detail.ejs
│   ├── contact.ejs
│   ├── my_reports.ejs
│   ├── login.ejs
│   ├── register.ejs
│   ├── cookie.ejs
│   └── 404.ejs
└── public/
    └── css/style.css       # Single stylesheet, includes theming
```

---

## Getting Started (Local Setup)

### Prerequisites
- Node.js installed
- A MongoDB Atlas connection string (or local MongoDB instance)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Abdullah-AbuZer/Joora-Complaint.git
   cd <repo-folder>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with your own MongoDB connection string:
   ```
   MONGO_URI=your_mongodb_atlas_connection_string
   ```
   > Each team member uses their own local `.env` file — it is not committed to GitHub.

4. Run the app:
   ```bash
   npm start
   ```

5. Open your browser at:
   ```
   http://localhost:3000
   ```

---

## Known Notes

- **"Cannot connect to database" locally or on Render:** Most likely the MongoDB Atlas cluster is paused (free tier clusters pause after a period of inactivity).
- **Slow first load on the live demo:** Render's free tier spins the server down after inactivity. The first request after a period of inactivity can take up to a minute to respond.
