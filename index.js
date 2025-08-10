// index.js
const express = require("express");
const path = require("path");
const { collection, VisitedCountryModel, WishCountryModel } = require("./mongodb");

const app = express();
app.use(express.json());

// Serve login page and static files
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/login.html"));
});
app.use(express.static(path.join(__dirname, "../public")));

// Login API - no changes here
app.post("/login", async (req, res) => {
  const { userId, pass } = req.body;
  try {
    const user = await collection.findOne({ name: userId });
    if (!user) return res.status(401).json({ error: "User not found" });
    if (user.password === pass) return res.json({ _id: user._id.toString() });
    return res.status(401).json({ error: "Invalid password" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Visited Countries API
app.get("/api/visited/:userId", async (req, res) => {
  try {
    const visited = await VisitedCountryModel.find({ userId: req.params.userId });
    res.json(visited);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch visited countries" });
  }
});

app.post("/api/visited/:userId", async (req, res) => {
  try {
    const { flagUrl, cca2, name } = req.body;
    const userId = req.params.userId;

    const exists = await VisitedCountryModel.findOne({ userId, cca2 });
    if (exists) return res.status(400).json({ error: "Already visited" });

    const newVisited = new VisitedCountryModel({ userId, flagUrl, cca2, name });
    await newVisited.save();
    res.json({ message: "Added to visited" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add visited country" });
  }
});

// Wish Countries API
app.get("/api/wish/:userId", async (req, res) => {
  try {
    const wish = await WishCountryModel.find({ userId: req.params.userId });
    res.json(wish);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch wish countries" });
  }
});

app.post("/api/wish/:userId", async (req, res) => {
  try {
    const { flagUrl, cca2, name } = req.body;
    const userId = req.params.userId;

    const exists = await WishCountryModel.findOne({ userId, cca2 });
    if (exists) return res.status(400).json({ error: "Already in wish list" });

    const newWish = new WishCountryModel({ userId, flagUrl, cca2, name });
    await newWish.save();
    res.json({ message: "Added to wish list" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to add wish country" });
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
