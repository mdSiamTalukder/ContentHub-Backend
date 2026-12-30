const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const cors = require("cors");

require("dotenv").config();

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: ["http://localhost:5173", "https://content-hub-frontend-iota.vercel.app"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Middleware
app.use(express.json());
app.use(morgan("dev"));

// Serve uploaded images
app.use("/images", express.static(path.join(__dirname, "images")));

// Multer File Upload Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "images"));
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// File Upload Route
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No image file provided",
      });
    }

    res.status(200).json({
      message: "File uploaded successfully",
      file: req.file,
      imageUrl: `/images/${req.file.filename}`,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Routes
app.use("/api", require("./routes/authRouter"));
app.use("/api/users", require("./routes/userRoute"));
app.use("/api/posts", require("./routes/postRoute"));
app.use("/api/categories", require("./routes/categoryRoute"));

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  })
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  });
