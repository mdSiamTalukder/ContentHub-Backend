const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");

require("dotenv").config();

const { upload } = require("./middlewares/upload");
const { uploadErrorHandler } = require("./middlewares/uploadErrorHandler");
const { uploadImage } = require("./Controllers/uploadControllers");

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

// Serve previously uploaded local images (keeps old post URLs working)
app.use("/images", express.static(path.join(__dirname, "images")));

// File Upload Route (in-memory buffer -> Cloudinary)
app.post("/api/upload", upload.single("image"), uploadImage);

// Routes
app.use("/api", require("./routes/authRouter"));
app.use("/api/users", require("./routes/userRoute"));
app.use("/api/posts", require("./routes/postRoute"));
app.use("/api/categories", require("./routes/categoryRoute"));

// Upload error handling (Multer limits, file filter, unexpected failures)
app.use(uploadErrorHandler);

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
