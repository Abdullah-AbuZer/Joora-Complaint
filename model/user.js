const db = require("mongoose"); // calling the mongoose library to build a schema for the users collection

// The schema defines the structure of every user document stored in MongoDB.
// Mongoose will validate data against this schema before saving it.
const userSchema = new db.Schema({
  name: {
    first: { type: String, required: true },
    last:  { type: String, required: true },
  },
  password: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,  // no two users can share the same email
  },
  isAdmin: { type: Boolean, default: false },
  // isAdmin controls whether this user can access the admin panel.
  // Default is false — new registrations are never admins automatically.
  // To promote a user to admin, run this in mongosh:
  //   db.users.updateOne({ email: "you@email.com" }, { $set: { isAdmin: true } })
});

module.exports = db.model("user", userSchema);
// Export the model so routes/index.js can use it to query the users collection
