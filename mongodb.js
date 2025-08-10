// mongodb.js
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/Login")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error:", err));


const LogInSchema = new mongoose.Schema({
  name: { type: String, required: true },
  password: { type: String, required: true },
});
const collection = mongoose.models.Collection1 || mongoose.model("Collection1", LogInSchema);

const VisitedCountrySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  flagUrl: String,
  cca2: String,
  name: String,
});
const VisitedCountryModel = mongoose.models.VisitedCountry || mongoose.model("VisitedCountry", VisitedCountrySchema);

const WishCountrySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  flagUrl: String,
  cca2: String,
  name: String,
});
const WishCountryModel = mongoose.models.WishCountry || mongoose.model("WishCountry", WishCountrySchema);

module.exports = { collection, VisitedCountryModel, WishCountryModel };
