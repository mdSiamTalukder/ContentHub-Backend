const multer = require("multer");

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    const error = new Error("Only JPEG, PNG, WebP or GIF images are allowed");
    error.status = 400;
    return cb(error);
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter,
});

module.exports = { upload, fileFilter, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE };
