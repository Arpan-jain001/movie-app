const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const movieRoutes = require("./routes/movies");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/movieCatalog";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.json({ message: "Server is running" });
});

app.use("/api/movies", movieRoutes);

app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid movie ID" });
  }

  res.status(500).json({ message: "Something went wrong on the server" });
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`Connected to MongoDB at ${MONGODB_URI}`);

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    console.error(
      "Start MongoDB locally or set MONGODB_URI to a working MongoDB Atlas connection string."
    );
    process.exit(1);
  }
}

startServer();
