const cloudinaryConfig = require("../config/cloudinary");

// POST /api/upload — sends the in-memory file buffer to Cloudinary
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No image file provided",
      });
    }

    const result = await cloudinaryConfig.uploadBuffer(req.file.buffer, {
      folder: "contenthub",
      resource_type: "image",
    });

    res.status(200).json({
      message: "File uploaded successfully",
      file: {
        fieldname: req.file.fieldname,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: result.secure_url,
      },
      imageUrl: result.secure_url,
    });
  } catch (error) {
    // Log upload failures server-side without exposing credentials
    console.error("UPLOAD ERROR:", {
      name: error.name,
      message: error.message,
      http_code: error.http_code,
    });

    res.status(500).json({
      message: "Image upload failed. Please try again.",
    });
  }
};
