const db = require("mongoose"); // calling the mongoose library to build a schema for the reports collection

// The schema defines the structure of every report document stored in MongoDB.
const reportSchema = new db.Schema(
  {
    web_id:   { type: Number, required: true },
    title:    { type: String, required: true },
    location: {
      city:   { type: String, required: true },
      area:   { type: String, required: true },
      street: { type: String, required: true },
    },
    category:    { type: String, required: true },
    date: {
      type: Date,
      default: Date.now,
      required: true,
      // getter: converts the raw Date object into a readable "YYYY-MM-DD" string
      // every time you access report.date in EJS it will already be a plain string
      get: (value) => value.toISOString().split("T")[0],
    },
    status:      { type: String, default: "Open" },
    description: String,
    user_ID: {
      type: db.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { getters: true }
  // { getters: true } tells Mongoose to apply the getter above automatically
  // so that report.date is always a "YYYY-MM-DD" string, not a raw Date object
);

module.exports = db.model("report", reportSchema);
// Export the model so routes/index.js can use it to query the reports collection
