const multer = require("multer");

// Central error handling for the upload pipeline (Multer limits,
// file filter rejections, and unexpected upload failures).
const uploadErrorHandler = (err, req, res, next) => {
  const isUploadPath = req.path === "/api/upload";

  if (err instanceof multer.MulterError) {
    console.error("UPLOAD ERROR (multer):", err.code);
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5MB or smaller"
        : "Invalid image upload request";
    return res.status(400).json({ message });
  }

  if (err && err.status === 400 && isUploadPath) {
    console.error("UPLOAD ERROR (validation):", err.message);
    return res.status(400).json({ message: err.message });
  }

  if (isUploadPath) {
    console.error("UPLOAD ERROR:", err.message);
    return res.status(500).json({
      message: "Image upload failed. Please try again.",
    });
  }

  return next(err);
};

module.exports = { uploadErrorHandler };
