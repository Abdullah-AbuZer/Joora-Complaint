 Joora : Complaint & Issue Reporting System

    1. Project Description
    2. Problem Statement
    3. Proposed Solution
    4. Dependencies
    5. Project Structure
    6. Team & Roles (Phase 1)
    7. Technical Features
    8. Project Routes
    9. how to run

============================================================================================================
1. Project Description

    Joora is a Complaint & Issue Reporting System is a web application that connects residents with city officials. Residents can report local infrastructure issues such as potholes,
    broken streetlights, or uncollected trash instantly. Admins can manage these reports, update their status, and ensure issues are resolved efficiently. The system is built using Node.js, Express,
    and EJS, with a responsive interface using Bootstrap.

============================================================================================================

2. Problem Statement

    What is the problem?  ==>  Residents cannot easily report local issues like potholes, broken streetlights, or trash.

    Who is affected?  ==>   Every citizen, driver, and pedestrian in the city is affected by these safety hazards.

    Why does the current situation fail?  ==>  Traditional methods like phone calls are slow, unorganized, and provide no way 
    to track if a fix is happening.

    How will a Node.js app improve it?  ==>  It provides a 24/7 digital platform for instant reporting, organized tracking, and direct feedback.

    What data needs to be stored in MongoDB?  ==>  We will store User Profiles (accounts), Issue Categories, Location Data, and the Live Status of every repair request.

============================================================================================================

3. Proposed Solution

    Our web application acts as a bridge between the city and its people:

    General Public (Guests): Can view a dashboard of recently resolved community issues.
    Registered Users       : Can log in to submit new reports and track their own complaint history.
    Administrators         : Use a special dashboard to manage the database and update report statuses from "Pending" to "Resolved."

============================================================================================================

4. Dependencies

    This project uses the following libraries and frameworks:
    Node.js (v18.x or later)
    Express (v4.x)
    EJS (v3.x)
    Bootstrap (v5.x)

============================================================================================================

5. Project Structure

├── app.js                 # Core server file
├── package.json           # Node.js dependencies and scripts
├── .gitignore             # Ignore node_modules and other files
├── README.md              # Project documentation
├── routes/
│   └── index.js           # Routing system
├── public/
│   └── css/
│     └── style.css      # Main stylesheet
├── views/
│   ├── home.ejs
│   ├── about.ejs
│   ├── features.ejs
│   ├── item.ejs
│   ├── contact.ejs
│   ├── 404.ejs
│   └── partials/
│       ├── header.ejs
│       └── footer.ejs

============================================================================================================

6. Team & Roles

    Eyass: Set up the server and the Home page.
    Hisham: Developed the Features and item_detail pages.
    Ihab: Built the about page .
    Abdullah: Created the Header, Footer, and 404 page.
    Zaid: Managed routing, built the contact page, and wrote the README.

============================================================================================================

7. Technical Features


  Dynamic Context: We pass data from routes to EJS views so pages can display unique information (like IDs).

  Template Inheritance: Reusable `header.ejs` and `footer.ejs` are shared across all pages.

  Advanced Routing: Supports normal and dynamic URLs (like pages with IDs).

  Responsive UI Basics: Bootstrap classes are applied for layout and styling consistency.

  Static Files : A `/public` folder is set up for CSS and images.

============================================================================================================

8. Project Routes (Current Phase)

    Our routing system is flexible, supporting multiple entry points for each view:
    
    Home: / or /home  => Community home (home page) .
    About: /about => Team information & project background (about page).
    Features: /features => what we offer (features page).
    Contact: /contact or  => Submit a new complaint (contact page).
    Report: /report/:id or /report_detail/:id or /item_detail/:id or /item/:id => report tracking (item_detail page).

============================================================================================================

9. How to Run

    git clone [repository-url]
    npm install
    npm start
    (Running on http://localhost:3000)