const db = require("mongoose");          // calling the mongoose library to connect to the database
require("dotenv").config({ path: "./DBConnectionString.env" }); // read the .env file that holds the connection string

function connectToDatabase() {
  const uri = process.env.DB_CONNECTION_STRING; // get the connection string from the .env file

  // if the connection string is missing, warn and stop — do not crash the app
  if (!uri) {
    console.error("No DB_CONNECTION_STRING found in DBConnectionString.env");
    return;
  }

  db.connect(uri)
    .then(() => {
      console.log("Connected to MongoDB Atlas");
    })
    .catch((err) => {
      console.error("MongoDB connection error:", err.message);
    });
}

module.exports = { connectToDatabase }; // export so app.js can call it
